import { useCallback, useEffect, useRef, useState } from 'react';
import type { BlueprintState } from '../types';
import { clearDraft, DRAFT_KEY, loadDraft, saveDraft } from '../services/blueprint/storage';

export type BlueprintPatch =
  | Partial<BlueprintState>
  | ((current: BlueprintState) => Partial<BlueprintState>);

/** `initial` is a project started on another page. It replaces the stored draft, which stays in the history. */
export function useBlueprintDraft(initial: BlueprintState | null) {
  const [draft, setDraft] = useState<BlueprintState | null>(() => initial ?? loadDraft());
  const [saveFailed, setSaveFailed] = useState(false);
  const received = useRef<BlueprintState | null>(null);

  // Saved on every change, so leaving the tab never loses the last keystrokes.
  useEffect(() => {
    // Text from another tab is already stored, and that tab may have newer text by now.
    if (draft && draft !== received.current) setSaveFailed(!saveDraft(draft));
  }, [draft]);

  // The same project open in another tab: take the newer text instead of saving old text over it.
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== DRAFT_KEY || !event.newValue) return;
      const stored = loadDraft();
      received.current = stored;
      setDraft((current) =>
        current && stored && stored.id === current.id && stored.updatedAt > current.updatedAt
          ? stored
          : current
      );
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const update = useCallback((patch: BlueprintPatch) => {
    setDraft((current) => {
      if (!current) return current;
      const changes = typeof patch === 'function' ? patch(current) : patch;
      if (Object.keys(changes).length === 0) return current;
      return { ...current, ...changes, updatedAt: new Date().toISOString() };
    });
  }, []);

  /** Clears the open project. Projects with content stay in the history. */
  const close = useCallback(() => {
    clearDraft();
    setDraft(null);
    setSaveFailed(false);
  }, []);

  return { draft, saveFailed, update, open: setDraft, close };
}
