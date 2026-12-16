import React from 'react';
import { AnalyzerInputMode, SampleMessage, ScreenshotScanResult } from '../../../types';
import { Card } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { AnalyzerSamplePicker } from './AnalyzerSamplePicker';
import { ScreenshotUploadPanel } from './ScreenshotUploadPanel';
import { useSettings } from '../../../context/SettingsContext';
import { Search, RotateCcw, Lock, Cpu, Link2, MessageSquare, Image } from 'lucide-react';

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
  onScreenshotExtracted: (scan: ScreenshotScanResult) => void;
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
  onScreenshotExtracted,
  onKeyDown,
}) => {
  const { t } = useSettings();

  const tabs: Array<{ id: AnalyzerInputMode; label: string; icon: React.ReactNode }> = [
    { id: 'text', label: t('modeTextTab'), icon: <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" /> },
    { id: 'url', label: t('modeUrlTab'), icon: <Link2 className="w-3.5 h-3.5" aria-hidden="true" /> },
    { id: 'screenshot', label: t('modeScreenshotTab'), icon: <Image className="w-3.5 h-3.5" aria-hidden="true" /> },
  ];

  return (
    <div className="space-y-4">
      <div className="bg-risk-medium-soft border-l-4 border-l-risk-medium p-4 rounded-control border border-risk-medium-border space-y-1">
        <div className="flex items-center gap-2 text-xs font-bold text-risk-medium-ink">
          <Lock className="w-4 h-4 text-risk-medium shrink-0" aria-hidden="true" />
          <span>{t('privacyNoticeTitle')}</span>
        </div>
        <p className="text-xs text-ink-secondary leading-relaxed">{t('privacyNoticeDesc')}</p>
      </div>

      {inputMode !== 'screenshot' && (
        <AnalyzerSamplePicker
          inputMode={inputMode}
          sampleList={sampleList}
          onSelectSample={onSelectSample}
        />
      )}

      <Card className="space-y-4">
        <div
          className="grid grid-cols-3 gap-1 p-1 rounded-control bg-surface-muted border border-hairline"
          role="tablist"
          aria-label={t('inputBoxTitle')}
        >
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={inputMode === tab.id}
              onClick={() => onModeChange(tab.id)}
              className={`min-h-[38px] inline-flex items-center justify-center gap-1 sm:gap-1.5 px-1.5 sm:px-2 py-1.5 rounded-badge text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer focus-ring whitespace-nowrap ${
                inputMode === tab.id
                  ? 'bg-brand text-white shadow-subtle'
                  : 'text-ink-muted hover:text-ink hover:bg-surface-elevated'
              }`}
            >
              <span className="shrink-0" aria-hidden="true">
                {tab.icon}
              </span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between pb-2 border-b border-hairline gap-2">
          <label
            htmlFor={inputMode === 'url' ? 'url-input' : inputMode === 'text' ? 'message-input' : undefined}
            className="text-xs font-bold text-ink uppercase tracking-wider block"
          >
            {inputMode === 'url'
              ? t('urlInputLabel')
              : inputMode === 'screenshot'
                ? t('screenshotPanelLabel')
                : t('inputBoxTitle')}
          </label>
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-badge text-[10px] font-semibold bg-accent-soft text-accent border border-accent-border shrink-0">
            <Cpu className="w-3 h-3" aria-hidden="true" />
            <span>{inputMode === 'screenshot' ? t('visionBadge') : t('heuristicBadge')}</span>
          </span>
        </div>

        {inputMode === 'screenshot' ? (
          <ScreenshotUploadPanel
            isParentBusy={isLoading}
            onExtracted={onScreenshotExtracted}
            onSwitchToText={() => onModeChange('text')}
          />
        ) : (
          <>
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
          </>
        )}

        <div className="pt-3 border-t border-hairline flex items-start gap-2 text-[11px] text-ink-muted">
          <Lock className="w-3.5 h-3.5 text-brand shrink-0 mt-0.5" aria-hidden="true" />
          <span>{inputMode === 'screenshot' ? t('screenshotPrivacyFooter') : t('privacyPill')}</span>
        </div>
      </Card>
    </div>
  );
};
