import { vi } from 'vitest';

// Node 22+ defines a native `localStorage` accessor on globalThis that returns
// undefined without the --localstorage-file flag, shadowing jsdom's storage.
// Replace it with a simple in-memory implementation when unavailable.
const storageDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
if (!storageDescriptor || typeof storageDescriptor.get === 'function') {
  const storage = new Map<string, string>();
  Object.defineProperty(globalThis, 'localStorage', {
    value: {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => {
        storage.set(key, String(value));
      },
      removeItem: (key: string) => {
        storage.delete(key);
      },
      clear: () => {
        storage.clear();
      },
      key: (index: number) => Array.from(storage.keys())[index] ?? null,
      get length() {
        return storage.size;
      },
    },
    writable: true,
    configurable: true,
  });
}

vi.mock('@/assets/sprite.svg', () => ({ default: new URL('file:///some/path/sprite.svg') }));

global.ResizeObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}));