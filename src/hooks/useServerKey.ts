import { useEffect, useState } from 'react';
import { checkServerKey, type GeminiRoute, type ServerKeyState } from '../services/geminiClient';

/** Whether the server can pay for a Gemini request. Skipped when the visitor brings their own key. */
export function useServerKey(route: GeminiRoute, userKey: string) {
  const [server, setServer] = useState<ServerKeyState | 'checking'>('checking');

  useEffect(() => {
    if (userKey) return;
    let active = true;
    const check = () => {
      void checkServerKey(route).then((state) => {
        if (active) setServer(state);
      });
    };
    check();
    window.addEventListener('online', check);
    return () => {
      active = false;
      window.removeEventListener('online', check);
    };
  }, [route, userKey]);

  return [server, setServer] as const;
}
