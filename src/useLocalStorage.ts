import { useCallback, useEffect, useState } from "react";
import { isSSR, tryParse, tryStringify } from "./utils";

type SetValue<T> = T | ((prev: T) => T);

export interface UseLocalStorageOptions<T> {
  serialize?: (value: T) => string;
  deserialize?: (value: string) => T;
}

export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  options: UseLocalStorageOptions<T> = {}
): [T, (value: SetValue<T>) => void, () => void] {
  const { serialize = tryStringify, deserialize = (v) => tryParse(v, initialValue) } = options;

  const readValue = useCallback((): T => {
    if (isSSR()) return initialValue;
    try {
      const raw = window.localStorage.getItem(key);
      return raw !== null ? deserialize(raw) : initialValue;
    } catch {
      return initialValue;
    }
  }, [key, initialValue, deserialize]);

  const [storedValue, setStoredValue] = useState<T>(readValue);

  const setValue = useCallback(
    (value: SetValue<T>) => {
      if (isSSR()) return;
      try {
        const newValue = value instanceof Function ? value(readValue()) : value;
        window.localStorage.setItem(key, serialize(newValue));
        setStoredValue(newValue);
        window.dispatchEvent(new StorageEvent("storage", { key, newValue: serialize(newValue) }));
      } catch {
        // storage might be full or disabled (e.g. incognito mode with strict settings)
      }
    },
    [key, serialize, readValue]
  );

  const removeValue = useCallback(() => {
    if (isSSR()) return;
    try {
      window.localStorage.removeItem(key);
      setStoredValue(initialValue);
      window.dispatchEvent(new StorageEvent("storage", { key, newValue: null }));
    } catch {
      // ignore
    }
  }, [key, initialValue]);

  // Sync across tabs
  useEffect(() => {
    const handler = (event: StorageEvent) => {
      if (event.key === key) {
        setStoredValue(
          event.newValue !== null ? deserialize(event.newValue) : initialValue
        );
      }
    };
    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, [key, initialValue, deserialize]);

  return [storedValue, setValue, removeValue];
}
