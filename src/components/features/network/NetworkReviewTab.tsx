import React, { useDeferredValue, useId, useMemo, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { useSettings } from '../../../context/SettingsContext';
import { fillCopy } from '../../../i18n/network/calc';
import { REVIEW_COPY, RULE_COPY } from '../../../i18n/network/review';
import { reviewConfig } from '../../../services/network/configHeuristic';
import { MAX_CONFIG_LENGTH, type ConfigVendor } from '../../../services/network/configParser';
import { REVIEW_EXAMPLES, RULE_COMMANDS } from '../../../services/network/reviewExamples';
import { Button } from '../../ui/Button';
import { inputClass } from '../blueprint/BlueprintFields';
import { GeminiReview } from './GeminiReview';
import { ReviewFindingRow } from './ReviewFindingRow';

const VENDOR_NAMES: Record<ConfigVendor, string> = { mikrotik: 'MikroTik', cisco: 'Cisco', linux: 'Linux', unknown: '' };

export const NetworkReviewTab: React.FC = () => {
  const { language } = useSettings();
  const copy = REVIEW_COPY[language];
  const rules = RULE_COPY[language];
  const id = useId();
  const [text, setText] = useState('');
  const [wasCut, setWasCut] = useState(false);
  // Typing stays smooth while a long configuration is checked.
  const config = useDeferredValue(text);
  const report = useMemo(() => reviewConfig(config), [config]);
  const isEmpty = !config.trim();

  const change = (next: string) => {
    setText(next.slice(0, MAX_CONFIG_LENGTH));
    setWasCut(next.length > MAX_CONFIG_LENGTH);
  };

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-10">
      <div className="min-w-0 space-y-3 lg:sticky lg:top-24">
        <p
          id={`${id}-warning`}
          className="flex gap-2.5 rounded-control border border-risk-medium-border bg-risk-medium-soft px-3.5 py-3 text-sm font-medium leading-relaxed text-risk-medium-ink"
        >
          <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {copy.warning}
        </p>
        <label htmlFor={`${id}-config`} className="block text-sm font-semibold text-ink">
          {copy.inputLabel}
        </label>
        <textarea
          id={`${id}-config`}
          value={text}
          onChange={(event) => change(event.target.value)}
          placeholder={copy.placeholder}
          aria-describedby={`${id}-warning ${id}-note`}
          autoCapitalize="none"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          className={`${inputClass} block h-72 resize-y py-3 font-mono leading-relaxed placeholder:font-sans [@media(pointer:fine)]:text-[13px] lg:h-[26rem]`}
        />
        <div className="flex flex-wrap items-center gap-2">
          <span id={`${id}-examples`} className="text-sm text-ink-muted">
            {copy.examples}
          </span>
          <div role="group" aria-labelledby={`${id}-examples`} className="flex gap-2">
            {REVIEW_EXAMPLES.map((example) => (
              <Button key={example.id} variant="outline" onClick={() => change(example.config)}>
                {example.name}
              </Button>
            ))}
          </div>
          {text && (
            <Button variant="ghost" onClick={() => change('')} className="ml-auto">
              {copy.clear}
            </Button>
          )}
        </div>
        <p id={`${id}-note`} className="text-sm leading-relaxed text-ink-muted">
          {copy.localNote}
        </p>
        <p role="status" className="text-sm font-medium text-risk-medium-ink">
          {wasCut && fillCopy(copy.tooLong, { max: MAX_CONFIG_LENGTH.toLocaleString(language === 'id' ? 'id-ID' : 'en-US') })}
        </p>
      </div>

      <div className="min-w-0 space-y-6">
        <section aria-labelledby={`${id}-results`}>
          <h2 id={`${id}-results`} className="sr-only">
            {copy.resultsTitle}
          </h2>
          <div role="status" className="space-y-1">
            <p className="text-2xl font-bold tracking-tight text-ink">
              {isEmpty
                ? copy.emptyTitle
                : report.findings.length > 0
                  ? fillCopy(copy.countFound, { count: report.findings.length })
                  : copy.noneFound}
            </p>
            <p className="max-w-[60ch] text-sm leading-relaxed text-ink-muted">
              {isEmpty
                ? copy.emptyBody
                : report.vendor === 'unknown'
                  ? copy.vendorUnknown
                  : fillCopy(copy.vendor, { name: VENDOR_NAMES[report.vendor], count: report.lineCount })}
              {!isEmpty && report.findings.length === 0 && (
                <span className="mt-1 block">{fillCopy(copy.noneFoundBody, { count: Object.keys(rules).length })}</span>
              )}
            </p>
          </div>
          {report.findings.length > 0 && (
            <ul className="mt-4 divide-y divide-hairline border-t border-hairline-strong">
              {report.findings.map((finding) => (
                <ReviewFindingRow
                  key={finding.id}
                  severity={finding.severity}
                  evidence={finding.evidence}
                  {...rules[finding.id]}
                  command={RULE_COMMANDS[finding.id]?.[report.vendor]}
                />
              ))}
            </ul>
          )}
        </section>
        {!isEmpty && <GeminiReview config={config} />}
      </div>
    </div>
  );
};
