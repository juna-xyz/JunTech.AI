import React, { useMemo, useRef, useState } from 'react';
import { ArrowRight, LockKeyhole } from 'lucide-react';
import { useSettings } from '../../../context/SettingsContext';
import { ANALYZER_MAX_CHAR } from '../../../hooks/useAnalyzerSession';
import { analyzeMessageLocally } from '../../../services/analyzer/heuristicEngine';
import { Button } from '../../ui/Button';
import { DASHBOARD_COPY, TEASER_PRESETS, type TeaserPreset } from './dashboardData';
import { TeaserPreviewCard } from './TeaserPreviewCard';

const MIN_MESSAGE_LENGTH = 10;

interface QuickScannerTeaserProps {
  onOpenInAnalyzer: (text: string) => void;
}

export const QuickScannerTeaser: React.FC<QuickScannerTeaserProps> = ({ onOpenInAnalyzer }) => {
  const { language, t } = useSettings();
  const copy = DASHBOARD_COPY[language];
  const [customText, setCustomText] = useState('');
  const [preset, setPreset] = useState<TeaserPreset | null>(null);
  const [showValidation, setShowValidation] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const inputText = preset?.text[language] ?? customText;
  const trimmedText = inputText.trim();
  const isTooLong = trimmedText.length > ANALYZER_MAX_CHAR;
  const isValid = trimmedText.length >= MIN_MESSAGE_LENGTH && !isTooLong;
  const validationMessage = isTooLong ? t('maxCharError') : showValidation && !isValid ? t('minCharError') : '';
  const liveReport = useMemo(
    () => isValid ? analyzeMessageLocally(trimmedText, language) : null,
    [isValid, trimmedText, language]
  );

  return (
    <section id="analisis-teaser" aria-labelledby="dashboard-heading" className="grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-12 xl:gap-16">
      <div className="min-w-0 lg:col-span-7">
        <h1 id="dashboard-heading" className="text-[clamp(2.25rem,11.8vw,2.875rem)] font-extrabold leading-[0.99] tracking-[-0.04em] text-ink sm:text-[clamp(2.875rem,7vw,5.25rem)] lg:text-[clamp(3.75rem,6.1vw,5.25rem)]">
          {copy.headingLead}{' '}
          <span className="block">{copy.headingAccent}</span>
        </h1>
        <p className="mt-4 max-w-[48ch] text-base leading-relaxed text-ink-secondary sm:mt-5 sm:text-lg">
          {copy.guidance}
        </p>

        <form
          className="mt-6 sm:mt-7"
          onSubmit={(event) => {
            event.preventDefault();
            if (isValid) {
              onOpenInAnalyzer(trimmedText);
              return;
            }
            setShowValidation(true);
            textareaRef.current?.focus();
          }}
        >
          <div className="rounded-card border border-control-line bg-surface focus-within:border-accent">
            <div className="flex items-center justify-between gap-3 px-4 pt-3.5 sm:px-5 sm:pt-4">
              <label htmlFor="teaser-message-input" className="text-sm font-semibold text-ink">
                {copy.inputLabel}
              </label>
              <span id="teaser-count" className={`shrink-0 text-xs tabular-nums ${isTooLong ? 'text-risk-high-ink' : 'text-ink-muted'}`}>
                {trimmedText.length} / {ANALYZER_MAX_CHAR}
              </span>
            </div>
            <textarea
              ref={textareaRef}
              id="teaser-message-input"
              value={inputText}
              onChange={(event) => {
                setPreset(null);
                setCustomText(event.target.value);
                setShowValidation(false);
              }}
              aria-describedby="teaser-count teaser-privacy teaser-validation"
              aria-invalid={Boolean(validationMessage)}
              autoComplete="off"
              spellCheck={false}
              rows={3}
              placeholder={copy.placeholder}
              className="block min-h-24 w-full resize-y bg-transparent px-4 py-2.5 text-base leading-relaxed text-ink caret-accent placeholder:text-ink-muted focus:outline-none sm:px-5"
            />
            <p id="teaser-validation" role="status" className={validationMessage ? 'px-4 pb-3 text-sm text-risk-high-ink sm:px-5' : 'sr-only'}>
              {validationMessage}
            </p>
            <div className="flex flex-col gap-3 border-t border-hairline px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <Button type="submit" size="md" className="gap-2 sm:shrink-0">
                {copy.openAnalyzer}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <p id="teaser-privacy" className="flex items-start gap-2 text-xs leading-relaxed text-ink-muted sm:max-w-56">
                <LockKeyhole className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-muted" aria-hidden="true" />
                {copy.privacy}
              </p>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-baseline gap-x-3 text-xs min-[360px]:text-sm sm:mt-2 sm:gap-x-4">
            <span className="basis-full text-ink-muted sm:basis-auto">{copy.examples}</span>
            {TEASER_PRESETS.map((example) => (
              <button
                key={example.id}
                type="button"
                aria-pressed={preset === example}
                onClick={() => {
                  setPreset(example);
                  setShowValidation(false);
                }}
                className={`min-h-11 rounded-control font-medium underline decoration-hairline-strong underline-offset-4 transition-colors hover:text-accent hover:decoration-current focus-ring ${preset === example ? 'text-accent decoration-current' : 'text-ink'}`}
              >
                {example.name[language]}
              </button>
            ))}
          </div>
        </form>
      </div>

      <div className="min-w-0 lg:col-span-5">
        <div role="status" aria-atomic="true" className="sr-only">
          {liveReport?.summaryHeading}
        </div>
        {liveReport ? (
          <TeaserPreviewCard inputText={trimmedText} report={liveReport} />
        ) : (
          <TeaserPhoto />
        )}
      </div>
    </section>
  );
};

function TeaserPhoto() {
  const { language } = useSettings();
  const [isLoading, setIsLoading] = useState(true);
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <figure className="overflow-hidden rounded-card border border-hairline bg-surface">
      {!imageFailed && (
        <div className="relative aspect-[4/3] bg-surface-muted sm:aspect-[3/2] lg:aspect-[11/10]">
          {isLoading && <div aria-hidden="true" className="absolute inset-0 bg-surface-elevated motion-safe:animate-pulse" />}
          <img
            src="/assets/images/hero-juntech.jpg"
            alt={DASHBOARD_COPY[language].photoAlt}
            width={1264}
            height={848}
            loading="eager"
            onLoad={() => setIsLoading(false)}
            onError={() => setImageFailed(true)}
            className="relative h-full w-full object-cover object-[58%_48%]"
          />
        </div>
      )}
      <figcaption className="flex items-center gap-3 px-4 py-3.5 text-sm font-semibold text-ink sm:px-5 sm:text-base">
        <span className="h-px w-6 shrink-0 bg-hairline-strong" aria-hidden="true" />
        Think Before You Click.
      </figcaption>
    </figure>
  );
}
