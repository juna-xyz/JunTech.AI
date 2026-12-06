import React, { useState, useEffect } from 'react';
import { TriggerSpan } from '../../../types';
import { useSettings } from '../../../context/SettingsContext';
import { ShieldAlert, AlertTriangle, Info, X } from 'lucide-react';

interface TriggerHighlighterProps {
  text: string;
  spans: TriggerSpan[];
  compact?: boolean;
}

export const TriggerHighlighter: React.FC<TriggerHighlighterProps> = ({
  text,
  spans,
  compact = false,
}) => {
  const { t, language } = useSettings();
  const [selectedSpanIndex, setSelectedSpanIndex] = useState<number | null>(null);

  useEffect(() => {
    setSelectedSpanIndex(spans.length > 0 && !compact ? 0 : null);
  }, [text, spans.length, compact]);

  const nodes: React.ReactNode[] = [];
  let cursor = 0;

  spans.forEach((span, idx) => {
    const safeStart = Math.max(cursor, Math.min(span.start, text.length));
    const safeEnd = Math.max(safeStart, Math.min(span.end, text.length));

    if (safeStart > cursor) {
      nodes.push(<span key={`txt-${idx}`}>{text.slice(cursor, safeStart)}</span>);
    }

    if (safeEnd > safeStart) {
      const sliceText = text.slice(safeStart, safeEnd);
      const isCrit = span.severity === 'CRITICAL';
      const isSelected = selectedSpanIndex === idx;

      nodes.push(
        <button
          key={`span-${idx}-${safeStart}`}
          type="button"
          onClick={() => setSelectedSpanIndex(isSelected ? null : idx)}
          aria-pressed={isSelected}
          title={`${span.label} (${isCrit ? t('criticalLabel') : t('warningLabel')})`}
          className={`inline rounded px-1.5 py-0.5 mx-0.5 font-mono text-[11px] sm:text-xs font-semibold underline decoration-wavy underline-offset-4 transition-all cursor-pointer focus-ring break-all ${
            isCrit
              ? 'bg-risk-high-soft text-risk-high decoration-risk-high border border-risk-high-border'
              : 'bg-risk-medium-soft text-risk-medium decoration-risk-medium border border-risk-medium-border'
          } ${isSelected ? 'ring-2 ring-cyan ring-offset-1 ring-offset-surface' : 'hover:brightness-110'}`}
        >
          {sliceText}
        </button>
      );
    }

    cursor = safeEnd;
  });

  if (cursor < text.length) {
    nodes.push(<span key="txt-end">{text.slice(cursor)}</span>);
  }

  const activeSpan = selectedSpanIndex !== null ? spans[selectedSpanIndex] : null;

  return (
    <div className="space-y-3">
      <div
        className={`rounded-control bg-surface-muted border border-hairline leading-relaxed font-sans break-words whitespace-pre-wrap text-ink-secondary ${
          compact ? 'p-3 text-xs' : 'p-4 text-xs sm:text-sm'
        }`}
      >
        {text ? nodes : <span className="text-ink-subtle italic">({language === 'en' ? 'Empty message' : 'Pesan kosong'})</span>}
      </div>

      {!compact && spans.length > 0 && (
        activeSpan ? (
          <div
            role="status"
            aria-live="polite"
            className={`p-3 rounded-control border text-xs space-y-1.5 animate-cg-fade-up ${
              activeSpan.severity === 'CRITICAL'
                ? 'bg-risk-high-soft/70 border-risk-high-border'
                : 'bg-risk-medium-soft/70 border-risk-medium-border'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-bold text-ink">
                {activeSpan.severity === 'CRITICAL' ? (
                  <ShieldAlert className="w-4 h-4 text-risk-high shrink-0" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-risk-medium shrink-0" aria-hidden="true" />
                )}
                <span>{activeSpan.label}</span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSpanIndex(null)}
                aria-label={t('close')}
                className="p-1 rounded text-ink-muted hover:text-ink focus-ring cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
            <p className="text-ink-secondary leading-relaxed">
              {activeSpan.educationalAdvice}
            </p>
            <p className="text-[11px] text-ink-muted">
              {t('triggerWordLabel')}{' '}
              <code className="font-mono px-1.5 py-0.5 rounded bg-surface border border-hairline text-ink">
                {activeSpan.text}
              </code>
            </p>
          </div>
        ) : (
          <p className="text-[11px] text-ink-muted flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-cyan shrink-0" aria-hidden="true" />
            <span>{t('noTriggerSelectedHint')}</span>
          </p>
        )
      )}
    </div>
  );
};
