import React, { useMemo, useState } from 'react';
import { AlertCircle, KeyRound, Sparkles } from 'lucide-react';
import { useSettings } from '../../../context/SettingsContext';
import { useBlueprintKeys } from '../../../hooks/useBlueprintKeys';
import { useServerKey } from '../../../hooks/useServerKey';
import { fillCopy } from '../../../i18n/network/calc';
import { FAILURE_COPY, REVIEW_COPY } from '../../../i18n/network/review';
import type { GeminiFailure } from '../../../services/geminiClient';
import { MAX_CONFIG_LENGTH } from '../../../services/network/configParser';
import { redactConfig } from '../../../services/network/configRedaction';
import { requestAiReview, type AiReview } from '../../../services/network/reviewClient';
import { Button } from '../../ui/Button';
import { BlueprintKeysDialog } from '../blueprint/BlueprintKeysDialog';
import { ReviewFindingRow } from './ReviewFindingRow';

const MIN_LENGTH = 20;

type Status = { kind: 'idle' } | { kind: 'loading' } | { kind: 'failed'; reason: GeminiFailure; key: string };

export const GeminiReview: React.FC<{ config: string }> = ({ config }) => {
  const { language } = useSettings();
  const copy = REVIEW_COPY[language];
  const [keys, setKeys] = useBlueprintKeys();
  const [isKeysOpen, setIsKeysOpen] = useState(false);
  const [server, setServer] = useServerKey('/api/network-review', keys.gemini);
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [answer, setAnswer] = useState<{ sentText: string; review: AiReview } | null>(null);
  const redacted = useMemo(() => redactConfig(config), [config]);

  const needsServer = !keys.gemini;
  const blockedBy =
    needsServer && server === 'no'
      ? FAILURE_COPY[language].notConfigured
      : needsServer && server === 'offline'
        ? FAILURE_COPY[language].offline
        : needsServer && server === 'checking'
          ? copy.aiChecking
          : redacted.text.trim().length < MIN_LENGTH
            ? copy.aiTooShort
            : redacted.text.length > MAX_CONFIG_LENGTH
              ? copy.aiTooLong
              : null;

  const isLoading = status.kind === 'loading';
  // A failure says nothing about a key that was entered afterwards.
  const failure = status.kind === 'failed' && status.key === keys.gemini ? status.reason : null;
  const needsKey = (needsServer && server === 'no') || failure === 'keyRejected';

  const send = async () => {
    setStatus({ kind: 'loading' });
    const outcome = await requestAiReview(redacted.text, language, keys.gemini);
    if (outcome.ok) {
      setAnswer({ sentText: redacted.text, review: outcome.review });
      setStatus({ kind: 'idle' });
      return;
    }
    if (outcome.reason === 'notConfigured') setServer('no');
    setStatus({ kind: 'failed', reason: outcome.reason, key: keys.gemini });
  };

  return (
    <section aria-labelledby="ai-review-heading" className="space-y-4 border-t border-hairline-strong pt-6">
      <div className="space-y-1">
        <h2 id="ai-review-heading" className="text-xl font-bold tracking-tight text-ink">
          {copy.aiTitle}
        </h2>
        <p className="max-w-[65ch] text-sm leading-relaxed text-ink-muted">{copy.aiBody}</p>
      </div>

      <details className="rounded-control border border-hairline-strong">
        <summary className="flex min-h-11 cursor-pointer items-center px-4 text-sm font-semibold text-ink">{copy.aiPreview}</summary>
        <pre className="max-h-72 overflow-y-auto whitespace-pre-wrap border-t border-hairline p-4 font-mono text-[13px] leading-relaxed text-ink-secondary [overflow-wrap:anywhere]">
          {redacted.text}
        </pre>
      </details>
      <p id="ai-review-note" className="text-sm leading-relaxed text-ink-muted">
        {blockedBy ?? fillCopy(copy.aiHidden, { secrets: redacted.secrets, addresses: redacted.addresses })}
      </p>

      <div className="flex flex-wrap gap-3">
        <Button
          variant="secondary"
          onClick={() => void send()}
          disabled={isLoading || blockedBy !== null}
          aria-describedby="ai-review-note"
          className="gap-2"
        >
          <Sparkles className="size-4 shrink-0" aria-hidden="true" />
          {isLoading ? copy.aiLoading : failure ? copy.aiRetry : copy.aiSend}
        </Button>
        {needsKey && (
          <Button id="bp-keys-button" variant="outline" onClick={() => setIsKeysOpen(true)} aria-haspopup="dialog" className="gap-2">
            <KeyRound className="size-4 shrink-0" aria-hidden="true" />
            {copy.aiKeys}
          </Button>
        )}
      </div>

      <div role="status" className="space-y-4">
        {isLoading && (
          <div className="space-y-2" aria-busy="true">
            <span className="sr-only">{copy.aiLoading}</span>
            <div className="h-4 w-3/4 animate-pulse rounded-badge bg-surface-elevated" />
            <div className="h-4 w-1/2 animate-pulse rounded-badge bg-surface-elevated" />
          </div>
        )}
        {failure && (
          <p className="flex gap-2 rounded-control border border-risk-high-border bg-risk-high-soft px-3.5 py-2.5 text-sm leading-relaxed text-risk-high-ink">
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {FAILURE_COPY[language][failure]}
          </p>
        )}
        {answer && !isLoading && (
          <>
            {answer.sentText !== redacted.text && <p className="text-sm font-medium text-risk-medium-ink">{copy.aiStale}</p>}
            <p className="max-w-[65ch] whitespace-pre-line text-base leading-relaxed text-ink [overflow-wrap:anywhere]">
              {answer.review.summary}
            </p>
            {answer.review.findings.length === 0 && <p className="text-sm text-ink-muted">{copy.aiNoFindings}</p>}
          </>
        )}
      </div>
      {answer && !isLoading && answer.review.findings.length > 0 && (
        <ul className="divide-y divide-hairline border-y border-hairline">
          {answer.review.findings.map((finding, index) => (
            <ReviewFindingRow key={index} {...finding} evidence={finding.evidence ? [{ text: finding.evidence }] : []} />
          ))}
        </ul>
      )}

      <BlueprintKeysDialog isOpen={isKeysOpen} keys={keys} onChange={setKeys} onClose={() => setIsKeysOpen(false)} />
    </section>
  );
};
