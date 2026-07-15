import type { ComponentHistory } from '../types';

export interface StorageAdapter {
  load(): ComponentHistory[];
  save(history: ComponentHistory[]): boolean;
  clear(): boolean;
}

export interface StorageConfig {
  key: string;
  maxItems: number;
}

const DEFAULT_CONFIG: StorageConfig = {
  key: 'rcg-component-history',
  maxItems: 50,
};

export class LocalStorageAdapter implements StorageAdapter {
  private config: StorageConfig;

  constructor(config?: Partial<StorageConfig>) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  load(): ComponentHistory[] {
    try {
      const stored = localStorage.getItem(this.config.key);
      return stored ? JSON.parse(stored) : [];
    } catch (err) {
      console.error('Failed to load history from storage:', err);
      return [];
    }
  }

  save(history: ComponentHistory[]): boolean {
    try {
      const limited = history.slice(0, this.config.maxItems);
      localStorage.setItem(this.config.key, JSON.stringify(limited));
      return true;
    } catch (err) {
      console.error('Failed to save history to storage:', err);
      return false;
    }
  }

  clear(): boolean {
    try {
      localStorage.removeItem(this.config.key);
      return true;
    } catch (err) {
      console.error('Failed to clear history from storage:', err);
      return false;
    }
  }

  getConfig(): StorageConfig {
    return { ...this.config };
  }
}

export function createStorageAdapter(config?: Partial<StorageConfig>): StorageAdapter {
  return new LocalStorageAdapter(config);
}
