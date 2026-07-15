import { describe, it, expect, beforeEach, vi } from 'vitest';
import { createStorageAdapter } from '../lib/storage';
import type { ComponentHistory, GeneratedComponent } from '../types';

describe('useComponentGenerator - storage adapter', () => {
  describe('LocalStorageAdapter', () => {
    let mockStore: Record<string, string>;

    beforeEach(() => {
      mockStore = {};
      global.localStorage = {
        getItem: (key: string) => mockStore[key] || null,
        setItem: (key: string, value: string) => {
          mockStore[key] = value;
        },
        removeItem: (key: string) => {
          delete mockStore[key];
        },
        clear: () => {
          mockStore = {};
        },
        length: 0,
        key: () => null,
      } as Storage;
    });

    it('초기에는 빈 배열을 반환해야 한다', () => {
      const adapter = createStorageAdapter();
      expect(adapter.load()).toEqual([]);
    });

    it('히스토리를 저장하고 로드해야 한다', () => {
      const adapter = createStorageAdapter();
      const history: ComponentHistory[] = [
        { id: '1', prompt: '버튼', timestamp: Date.now() },
      ];

      const saved = adapter.save(history);
      expect(saved).toBe(true);

      const loaded = adapter.load();
      expect(loaded).toHaveLength(1);
      expect(loaded[0].prompt).toBe('버튼');
    });

    it('최대 50개까지만 저장해야 한다', () => {
      const adapter = createStorageAdapter();
      const history: ComponentHistory[] = Array.from({ length: 60 }, (_, i) => ({
        id: `${i}`,
        prompt: `component-${i}`,
        timestamp: Date.now() + i,
      }));

      adapter.save(history);
      const loaded = adapter.load();

      expect(loaded).toHaveLength(50);
      expect(loaded[0].prompt).toBe('component-0');
      expect(loaded[49].prompt).toBe('component-49');
    });

    it('히스토리를 제거해야 한다', () => {
      const adapter = createStorageAdapter();
      const history: ComponentHistory[] = [
        { id: '1', prompt: '컴포넌트1', timestamp: Date.now() },
        { id: '2', prompt: '컴포넌트2', timestamp: Date.now() },
      ];

      adapter.save(history);
      let loaded = adapter.load();
      expect(loaded).toHaveLength(2);

      const updated = loaded.filter((h) => h.id !== '1');
      adapter.save(updated);
      loaded = adapter.load();

      expect(loaded).toHaveLength(1);
      expect(loaded[0].id).toBe('2');
    });

    it('히스토리를 초기화해야 한다', () => {
      const adapter = createStorageAdapter();
      const history: ComponentHistory[] = [
        { id: '1', prompt: '컴포넌트1', timestamp: Date.now() },
      ];

      adapter.save(history);
      const cleared = adapter.clear();
      expect(cleared).toBe(true);

      const loaded = adapter.load();
      expect(loaded).toEqual([]);
    });
  });
});
