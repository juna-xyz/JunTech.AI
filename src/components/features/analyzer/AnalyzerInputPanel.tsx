import React from 'react';
import { AnalyzerInputMode, SampleMessage } from '../../../types';
import { Card } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { AnalyzerSamplePicker } from './AnalyzerSamplePicker';
import { useSettings } from '../../../context/SettingsContext';
import { Search, RotateCcw, Lock, Cpu, Link2, MessageSquare } from 'lucide-react';

interface AnalyzerInputPanelProps {
  inputMode: AnalyzerInputMode;
  onModeChange: (mode: AnalyzerInputMode) => void;
  inputText: string;
  maxChar: number;
  isLoading: boolean;
  sampleList: SampleMessage[];
  onInputChange: (value: string) => void;
  onSelectSample: (sampleText: string) => void;
  onAnalyze: () => void;
  onClear: () => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement | HTMLInputElement>) => void;
}

export const AnalyzerInputPanel: React.FC<AnalyzerInputPanelProps> = ({
  inputMode,
  onModeChange,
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
    <div className="space-y-4">
      <div className="bg-risk-medium-soft border-l-4 border-l-risk-medium p-4 rounded-control border border-risk-medium-border space-y-1">
        <div className="flex items-center gap-2 text-xs font-bold text-risk-medium-ink">
          <Lock className="w-4 h-4 text-risk-medium shrink-0" aria-hidden="true" />
          <span>{t('privacyNoticeTitle')}</span>
        </div>
        <p className="text-xs text-ink-secondary leading-relaxed">{t('privacyNoticeDesc')}</p>
      </div>

      <AnalyzerSamplePicker
        inputMode={inputMode}
        sampleList={sampleList}
        onSelectSample={onSelectSample}
      />

      <Card className="space-y-4">
        <div
          className="grid grid-cols-2 gap-1.5 p-1 rounded-control bg-surface-muted border border-hairline"
          role="tablist"
          aria-label={t('inputBoxTitle')}
        >
          <button
            type="button"
            role="tab"
            aria-selected={inputMode === 'text'}
            onClick={() => onModeChange('text')}
            className={`min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-badge text-xs font-semibold transition-colors cursor-pointer focus-ring ${
              inputMode === 'text'
                ? 'bg-brand text-white shadow-subtle'
                : 'text-ink-muted hover:text-ink hover:bg-surface-elevated'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t('modeTextTab')}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={inputMode === 'url'}
            onClick={() => onModeChange('url')}
            className={`min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-badge text-xs font-semibold transition-colors cursor-pointer focus-ring ${
              inputMode === 'url'
                ? 'bg-brand text-white shadow-subtle'
                : 'text-ink-muted hover:text-ink hover:bg-surface-elevated'
            }`}
          >
            <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t('modeUrlTab')}</span>
          </button>
        </div>

        <div className="flex items-center justify-between pb-2 border-b border-hairline">
          <label
            htmlFor={inputMode === 'url' ? 'url-input' : 'message-input'}
            className="text-xs font-bold text-ink uppercase tracking-wider block"
          >
            {inputMode === 'url' ? t('urlInputLabel') : t('inputBoxTitle')}
          </label>
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-badge text-[10px] font-semibold bg-accent-soft text-accent border border-accent-border">
            <Cpu className="w-3 h-3" aria-hidden="true" />
            <span>{t('heuristicBadge')}</span>
          </span>
        </div>

        {inputMode === 'url' ? (
          <input
            id="url-input"
            type="url"
            value={inputText}
            onChange={(e) => onInputChange(e.target.value.slice(0, maxChar))}
            onKeyDown={onKeyDown}
            maxLength={maxChar}
            placeholder={t('urlPlaceholder')}
            className="w-full p-3.5 rounded-control border border-hairline-strong bg-surface-muted text-ink placeholder:text-ink-subtle text-xs sm:text-sm font-mono focus-ring transition-colors"
          />
        ) : (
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
        )}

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
          <Button variant="primary" size="md" onClick={onAnalyze} disabled={isLoading} className="w-full">
            <Search className="w-4 h-4 mr-2" aria-hidden="true" />
            <span>{isLoading ? t('analyzingBtn') : t('analyzeBtn')}</span>
          </Button>
          <p className="text-[11px] text-ink-subtle text-center">
            {inputMode === 'url' ? t('urlSafetyNote') : t('shortcutHint')}
          </p>
        </div>

        <div className="pt-3 border-t border-hairline flex items-start gap-2 text-[11px] text-ink-muted">
          <Lock className="w-3.5 h-3.5 text-brand shrink-0 mt-0.5" aria-hidden="true" />
          <span>{t('privacyPill')}</span>
        </div>
      </Card>
    </div>
  );
};
