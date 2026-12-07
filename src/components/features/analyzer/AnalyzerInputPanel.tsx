import React from 'react';
import { SampleMessage } from '../../../types';
import { Card } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { useSettings } from '../../../context/SettingsContext';
import { Search, RotateCcw, Sparkles, Lock, Cpu } from 'lucide-react';

interface AnalyzerInputPanelProps {
  inputText: string;
  maxChar: number;
  isLoading: boolean;
  sampleList: SampleMessage[];
  onInputChange: (value: string) => void;
  onSelectSample: (sampleText: string) => void;
  onAnalyze: () => void;
  onClear: () => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
}

export const AnalyzerInputPanel: React.FC<AnalyzerInputPanelProps> = ({
  inputText,
  maxChar,
  isLoading,
  sampleList,
  onInputChange,
  onSelectSample,
  onAnalyze,
  onClear,
  onKeyDown,
}) => {
  const { t } = useSettings();

  return (
    <section aria-label={t('inputBoxTitle')} className="lg:col-span-5 space-y-4">
      <div className="bg-risk-medium-soft border-l-4 border-l-risk-medium p-4 rounded-control border border-risk-medium-border space-y-1">
        <div className="flex items-center gap-2 text-xs font-bold text-risk-medium-ink">
          <Lock className="w-4 h-4 text-risk-medium shrink-0" aria-hidden="true" />
          <span>{t('privacyNoticeTitle')}</span>
        </div>
        <p className="text-xs text-ink-secondary leading-relaxed">{t('privacyNoticeDesc')}</p>
      </div>

      <Card className="space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-ink">{t('loadSampleTitle')}</span>
          <span className="text-[11px] text-accent font-semibold">
            {sampleList.length} {t('casesAvailable')}
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
          {sampleList.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => onSelectSample(sample.fullText)}
              className="text-left p-2.5 rounded-control bg-surface-muted hover:bg-surface-elevated border border-hairline hover:border-brand-border transition-colors cursor-pointer focus-ring flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <span className="text-xs font-semibold text-ink block truncate">
                  <Sparkles className="w-3 h-3 inline mr-1.5 text-brand" aria-hidden="true" />
                  {sample.title}
                </span>
                <span className="text-[11px] text-ink-muted block truncate">{sample.tacticTag}</span>
              </div>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-badge border shrink-0 ${
                  sample.riskHint === 'LOW'
                    ? 'bg-risk-low-soft text-risk-low-ink border-risk-low-border'
                    : 'bg-risk-high-soft text-risk-high-ink border-risk-high-border'
                }`}
              >
                {sample.riskHint}
              </span>
            </button>
          ))}
        </div>
      </Card>

      <Card className="space-y-4">
        <div className="flex items-center justify-between pb-2.5 border-b border-hairline">
          <label
            htmlFor="message-input"
            className="text-xs font-bold text-ink uppercase tracking-wider block"
          >
            {t('inputBoxTitle')}
          </label>
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-badge text-[10px] font-semibold bg-accent-soft text-accent border border-accent-border">
            <Cpu className="w-3 h-3" aria-hidden="true" />
            <span>{t('heuristicBadge')}</span>
          </span>
        </div>

        <textarea
          id="message-input"
          value={inputText}
          onChange={(e) => onInputChange(e.target.value.slice(0, maxChar))}
          onKeyDown={onKeyDown}
          maxLength={maxChar}
          placeholder={t('analyzerPlaceholder')}
          rows={6}
          className="w-full p-3.5 rounded-control border border-hairline-strong bg-surface-muted text-ink placeholder:text-ink-subtle text-xs sm:text-sm leading-relaxed focus-ring transition-colors resize-none font-sans"
        />

        <div className="flex items-center justify-between text-xs text-ink-muted">
          <span className={inputText.length > maxChar * 0.9 ? 'text-risk-high-ink font-semibold' : ''}>
            {inputText.length} / {maxChar} {t('charCount')}
          </span>
          {inputText && (
            <button
              type="button"
              onClick={onClear}
              disabled={isLoading}
              className="text-ink-muted hover:text-risk-high-ink transition-colors inline-flex items-center gap-1 cursor-pointer focus-ring rounded px-1.5 py-1"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('clearBtn')}</span>
            </button>
          )}
        </div>

        <div className="space-y-2 pt-1">
          <Button
            variant="primary"
            size="md"
            onClick={onAnalyze}
            disabled={isLoading}
            className="w-full"
          >
            <Search className="w-4 h-4 mr-2" aria-hidden="true" />
            <span>{isLoading ? t('analyzingBtn') : t('analyzeBtn')}</span>
          </Button>
          <p className="text-[11px] text-ink-subtle text-center">{t('shortcutHint')}</p>
        </div>

        <div className="pt-3 border-t border-hairline flex items-start gap-2 text-[11px] text-ink-muted">
          <Lock className="w-3.5 h-3.5 text-brand shrink-0 mt-0.5" aria-hidden="true" />
          <span>{t('privacyPill')}</span>
        </div>
      </Card>
    </section>
  );
};
