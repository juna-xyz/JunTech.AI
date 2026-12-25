import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Sparkles } from 'lucide-react';
import type { BlueprintState } from '../../../types';
import type { TranslationKey } from '../../../i18n/translations';
import type { BlueprintPatch } from '../../../hooks/useBlueprintDraft';
import { useSettings } from '../../../context/SettingsContext';
import {
  checkServerKey,
  expandIdea,
  type ExpandFailure,
  type ServerKeyState,
} from '../../../services/blueprint/expandClient';
import { mergeSuggestion } from '../../../services/blueprint/presets';
import { Button } from '../../ui/Button';
import { buttonPressClass } from './BlueprintFields';

const MIN_IDEA_LENGTH = 10;

const FAILURE_KEYS: Record<ExpandFailure, TranslationKey> = {
  limited: 'bpAiLimited',
  keyRejected: 'bpAiKeyRejected',
  notConfigured: 'bpAiNoKey',
  busy: 'bpAiBusy',
  timeout: 'bpAiTimeout',
  offline: 'bpAiOffline',
  failed: 'bpAiFailed',
};

type Status = 'idle' | 'loading' | 'done' | 'nothing' | ExpandFailure;

interface BlueprintAutoFillProps {
  draft: BlueprintState;
  userKey: string;
  onUpdate: (patch: BlueprintPatch) => void;
  onOpenKeys: () => void;
}

export const BlueprintAutoFill: React.FC<BlueprintAutoFillProps> = ({ draft, userKey, onUpdate, onOpenKeys }) => {
  const { t } = useSettings();
  const [server, setServer] = useState<ServerKeyState | 'checking'>('checking');
  const [status, setStatus] = useState<Status>('idle');
  const latestDraft = useRef(draft);
  latestDraft.current = draft;

  useEffect(() => {
    if (userKey) return;
    let active = true;
    const check = () => {
      void checkServerKey().then((state) => {
        if (active) setServer(state);
      });
    };
    check();
    window.addEventListener('online', check);
    return () => {
      active = false;
      window.removeEventListener('online', check);
    };
  }, [userKey]);

  useEffect(() => setStatus('idle'), [userKey]);

  const blockedBy: TranslationKey | null =
    !userKey && server === 'no'
      ? 'bpAiNoKey'
      : !userKey && server === 'offline'
        ? 'bpAiOffline'
        : !userKey && server === 'checking'
          ? 'bpAiChecking'
          : draft.idea.trim().length < MIN_IDEA_LENGTH
            ? 'bpAiNeedIdea'
            : null;
  const isLoading = status === 'loading';
  const isFailure = status in FAILURE_KEYS;

  const fill = async () => {
    setStatus('loading');
    const outcome = await expandIdea(draft.idea, draft.outputLang, userKey);
    if (!outcome.ok) {
      if (outcome.reason === 'notConfigured') setServer('no');
      setStatus(outcome.reason);
      return;
    }
    // Merged against the latest draft, so text typed while waiting is kept.
    const filled = Object.keys(mergeSuggestion(latestDraft.current, outcome.suggestion)).length > 0;
    setStatus(filled ? 'done' : 'nothing');
    onUpdate((current) => (current.id === draft.id ? mergeSuggestion(current, outcome.suggestion) : {}));
  };

  return (
    <div className="space-y-2.5">
      <Button
        id="bp-ai-fill"
        variant="secondary"
        onClick={() => void fill()}
        disabled={isLoading || blockedBy !== null}
        aria-describedby="bp-ai-note"
        className={`w-full gap-2 ${buttonPressClass}`}
      >
        <Sparkles className="size-4 shrink-0" aria-hidden="true" />
        {t(isLoading ? 'bpAiLoading' : isFailure ? 'bpAiRetry' : 'bpAiButton')}
      </Button>

      <div id="bp-ai-note" className="space-y-2 text-sm leading-relaxed text-ink-muted">
        {blockedBy && !isFailure && <p>{t(blockedBy)}</p>}
        <p>{t('bpAiDisclosure')}</p>
      </div>
      {(blockedBy === 'bpAiNoKey' || status === 'keyRejected') && (
        <Button variant="outline" onClick={onOpenKeys}>
          {t('bpKeysButton')}
        </Button>
      )}

      <div role="status">
        {isLoading && (
          <div className="space-y-2" aria-busy="true">
            <span className="sr-only">{t('bpAiLoading')}</span>
            <div className="h-4 w-3/4 rounded-badge bg-surface-elevated animate-pulse" />
            <div className="h-4 w-1/2 rounded-badge bg-surface-elevated animate-pulse" />
          </div>
        )}
        {(status === 'done' || status === 'nothing') && (
          <p className="flex gap-2 text-sm leading-relaxed text-risk-low-ink">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {t(status === 'done' ? 'bpAiDone' : 'bpAiNothing')}
          </p>
        )}
        {isFailure && (
          <p className="flex gap-2 rounded-control border border-risk-high-border bg-risk-high-soft px-3.5 py-2.5 text-sm leading-relaxed text-risk-high-ink">
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {t(FAILURE_KEYS[status as ExpandFailure])}
          </p>
        )}
      </div>
    </div>
  );
};
