import { useCallback, useEffect, useState } from 'react';
import type { BlueprintLang, BlueprintState } from '../types';
import { createBlueprint } from '../services/blueprint/presets';
import { clearDraft, DRAFT_KEY, loadDraft, saveDraft } from '../services/blueprint/storage';

export type BlueprintPatch =
  | Partial<BlueprintState>
  | ((current: BlueprintState) => Partial<BlueprintState>);

/** `initial` is a project started on another page. It replaces the stored draft, which stays in the history. */
export function useBlueprintDraft(initial: BlueprintState | null) {
  const [draft, setDraft] = useState<BlueprintState | null>(() => initial ?? loadDraft());
  const [saveFailed, setSaveFailed] = useState(false);

  // Saved on every change, so leaving the tab never loses the last keystrokes.
  useEffect(() => {
    if (draft) setSaveFailed(!saveDraft(draft));
  }, [draft]);

  // The same project open in another tab: take the newer text instead of saving old text over it.
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== DRAFT_KEY || !event.newValue) return;
      const stored = loadDraft();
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

  const start = useCallback((presetId: string, lang: BlueprintLang) => {
    setDraft(createBlueprint(presetId, lang));
  }, []);

  /** Returns to the Start screen. Projects with content stay in the history. */
  const close = useCallback(() => {
    clearDraft();
    setDraft(null);
    setSaveFailed(false);
  }, []);

  return { draft, saveFailed, update, start, open: setDraft, close };
}
