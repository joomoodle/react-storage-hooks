import { useCallback, useState } from "react";
import { isSSR, tryParse, tryStringify } from "./utils";

type SetValue<T> = T | ((prev: T) => T);

export interface UseSessionStorageOptions<T> {
  serialize?: (value: T) => string;
  deserialize?: (value: string) => T;
}

export function useSessionStorage<T>(
  key: string,
  initialValue: T,
  options: UseSessionStorageOptions<T> = {}
): [T, (value: SetValue<T>) => void, () => void] {
  const { serialize = tryStringify, deserialize = (v) => tryParse(v, initialValue) } = options;

  const readValue = useCallback((): T => {
    if (isSSR()) return initialValue;
    try {
      const raw = window.sessionStorage.getItem(key);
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
        window.sessionStorage.setItem(key, serialize(newValue));
        setStoredValue(newValue);
      } catch {
        // storage might be disabled
      }
    },
    [key, serialize, readValue]
  );

  const removeValue = useCallback(() => {
    if (isSSR()) return;
    try {
      window.sessionStorage.removeItem(key);
      setStoredValue(initialValue);
    } catch {
      // ignore
    }
  }, [key, initialValue]);

  return [storedValue, setValue, removeValue];
}
