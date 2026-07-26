import { useCallback, useEffect, useState } from 'react';
import { readJSON, writeJSON } from '../lib/storage';

// Generic localStorage-backed state hook. Keeps React state and localStorage
// in sync across tabs via the storage event.
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => readJSON(key, initialValue));

  useEffect(() => {
    writeJSON(key, value);
  }, [key, value]);

  useEffect(() => {
    function onStorage(e) {
      if (e.key === `apsd:${key}` && e.newValue != null) {
        try {
          setValue(JSON.parse(e.newValue));
        } catch {
          /* ignore malformed */
        }
      }
    }
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [key]);

  const reset = useCallback(() => setValue(initialValue), [initialValue]);

  return [value, setValue, reset];
}
