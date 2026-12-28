import React from 'react';
import { AlertTriangle, CircleAlert, Info } from 'lucide-react';
import { useSettings } from '../../../context/SettingsContext';
import { fillCopy } from '../../../i18n/network/calc';
import { REVIEW_COPY, SEVERITY_COPY } from '../../../i18n/network/review';
import type { Severity } from '../../../services/network/configHeuristic';

const LOOKS: Record<Severity, { Icon: typeof Info; color: string }> = {
  high: { Icon: AlertTriangle, color: 'text-risk-high-ink' },
  medium: { Icon: CircleAlert, color: 'text-risk-medium-ink' },
  low: { Icon: Info, color: 'text-ink-muted' },
};

interface ReviewFindingRowProps {
  severity: Severity;
  title: string;
  /** Lines from the config. The number is left out when it is unknown. */
  evidence: Array<{ line?: number; text: string }>;
  reason: string;
  fix: string;
  command?: string;
}

export const ReviewFindingRow: React.FC<ReviewFindingRowProps> = ({ severity, title, evidence, reason, fix, command }) => {
  const { language } = useSettings();
  const copy = REVIEW_COPY[language];
  const { Icon, color } = LOOKS[severity];

  return (
    <li className="grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-2 py-5">
      <Icon className={`mt-1 size-5 ${color}`} aria-hidden="true" />
      <div className="min-w-0 space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
          <h3 className="text-base font-bold text-ink [overflow-wrap:anywhere] sm:text-lg">{title}</h3>
          <span className={`text-sm font-semibold ${color}`}>{SEVERITY_COPY[language][severity]}</span>
        </div>
        {evidence.length > 0 && (
          <ul className="space-y-1 text-sm">
            {evidence.map((item, index) => (
              <li key={index} className="flex flex-wrap gap-x-3">
                {item.line !== undefined && (
                  <span className="shrink-0 tabular-nums text-ink-muted">{fillCopy(copy.line, { line: item.line })}</span>
                )}
                <code className="min-w-0 font-mono text-[13px] text-ink [overflow-wrap:anywhere]">{item.text}</code>
              </li>
            ))}
          </ul>
        )}
        <p className="max-w-[65ch] whitespace-pre-line text-sm leading-relaxed text-ink-secondary [overflow-wrap:anywhere]">{reason}</p>
        {fix && (
          <p className="max-w-[65ch] whitespace-pre-line text-sm leading-relaxed text-ink-secondary [overflow-wrap:anywhere]">
            <strong className="font-semibold text-ink">{copy.fixLabel}: </strong>
            {fix}
          </p>
        )}
        {command && (
          <pre className="dark whitespace-pre-wrap rounded-control border border-hairline-strong bg-canvas p-3.5 font-mono text-[13px] leading-relaxed text-ink [overflow-wrap:anywhere]">
            {command}
          </pre>
        )}
      </div>
    </li>
  );
};
