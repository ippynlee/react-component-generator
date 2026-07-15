import { useState, useCallback, useEffect } from 'react';
import type { GeneratedComponent, Provider, ComponentHistory } from '../types';

const STORAGE_KEY = 'rcg-component-history';
const MAX_HISTORY = 50;

interface UseComponentGeneratorReturn {
  components: GeneratedComponent[];
  history: ComponentHistory[];
  isLoading: boolean;
  error: string | null;
  generate: (prompt: string, apiKey: string | undefined, provider: Provider) => Promise<void>;
  removeComponent: (id: string) => void;
  clearAll: () => void;
  removeHistory: (id: string) => void;
  clearHistory: () => void;
}

const loadHistoryFromStorage = (): ComponentHistory[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

const saveHistoryToStorage = (history: ComponentHistory[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  } catch {
    console.error('Failed to save history to localStorage');
  }
};

const addToHistory = (id: string, prompt: string): void => {
  const history = loadHistoryFromStorage();
  const newEntry: ComponentHistory = {
    id,
    prompt,
    timestamp: Date.now(),
  };

  const updated = [newEntry, ...history].slice(0, MAX_HISTORY);
  saveHistoryToStorage(updated);
};

const removeFromHistory = (id: string): void => {
  const history = loadHistoryFromStorage();
  const updated = history.filter((item) => item.id !== id);
  saveHistoryToStorage(updated);
};

const clearHistoryStorage = (): void => {
  localStorage.removeItem(STORAGE_KEY);
};

export function useComponentGenerator(): UseComponentGeneratorReturn {
  const [components, setComponents] = useState<GeneratedComponent[]>([]);
  const [history, setHistory] = useState<ComponentHistory[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadedHistory = loadHistoryFromStorage();
    setHistory(loadedHistory);
  }, []);

  const generate = useCallback(async (prompt: string, apiKey: string | undefined, provider: Provider) => {
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, ...(apiKey && { apiKey }), provider }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate component');
      }

      const newComponent: GeneratedComponent = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        prompt,
        code: data.code,
        createdAt: new Date(),
      };

      setComponents((prev) => [newComponent, ...prev]);

      addToHistory(newComponent.id, prompt);
      setHistory(loadHistoryFromStorage());
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const removeComponent = useCallback((id: string) => {
    setComponents((prev) => prev.filter((c) => c.id !== id));
    removeFromHistory(id);
    setHistory(loadHistoryFromStorage());
  }, []);

  const clearAll = useCallback(() => {
    setComponents([]);
    clearHistoryStorage();
    setHistory([]);
  }, []);

  const removeHistory = useCallback((id: string) => {
    removeFromHistory(id);
    setHistory(loadHistoryFromStorage());
  }, []);

  const clearHistory = useCallback(() => {
    clearHistoryStorage();
    setHistory([]);
  }, []);

  return { components, history, isLoading, error, generate, removeComponent, clearAll, removeHistory, clearHistory };
}
