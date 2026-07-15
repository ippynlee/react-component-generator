import { useState, useCallback, useEffect } from 'react';
import type { GeneratedComponent, Provider, ComponentHistory } from '../types';
import { createStorageAdapter, type StorageAdapter } from '../lib/storage';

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

export function useComponentGenerator(storageAdapter?: StorageAdapter): UseComponentGeneratorReturn {
  const [components, setComponents] = useState<GeneratedComponent[]>([]);
  const [history, setHistory] = useState<ComponentHistory[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const storage = storageAdapter ?? createStorageAdapter();

  useEffect(() => {
    const loadedHistory = storage.load();
    setHistory(loadedHistory);
  }, [storage]);

  const addToHistory = useCallback((id: string, prompt: string): void => {
    setHistory((prevHistory) => {
      const newEntry: ComponentHistory = {
        id,
        prompt,
        timestamp: Date.now(),
      };
      const updated = [newEntry, ...prevHistory];
      storage.save(updated);
      return updated;
    });
  }, [storage]);

  const removeHistoryItem = useCallback((id: string): void => {
    setHistory((prevHistory) => {
      const updated = prevHistory.filter((item) => item.id !== id);
      storage.save(updated);
      return updated;
    });
  }, [storage]);

  const clearHistoryStorage = useCallback((): void => {
    storage.clear();
    setHistory([]);
  }, [storage]);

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
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [addToHistory]);

  const removeComponent = useCallback((id: string) => {
    setComponents((prev) => prev.filter((c) => c.id !== id));
    removeHistoryItem(id);
  }, [removeHistoryItem]);

  const clearAll = useCallback(() => {
    setComponents([]);
  }, []);

  return { components, history, isLoading, error, generate, removeComponent, clearAll, removeHistory: removeHistoryItem, clearHistory: clearHistoryStorage };
}
