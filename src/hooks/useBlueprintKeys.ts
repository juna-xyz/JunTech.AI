import { useEffect, useState } from 'react';
import { KEYS_KEY, loadKeys } from '../services/blueprint/storage';

/** The visitor's own API keys. A key saved or deleted in another tab changes here too. */
export function useBlueprintKeys() {
  const [keys, setKeys] = useState(loadKeys);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      // The browser reports a full clear with a null key
      if (event.key === KEYS_KEY || event.key === null) setKeys(loadKeys());
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  return [keys, setKeys] as const;
}
