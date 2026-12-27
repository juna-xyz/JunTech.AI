import React from 'react';
import type { AnalyzerInputMode, ScreenshotScanResult } from '../../../types';
import { Card } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { ScreenshotUploadPanel } from './ScreenshotUploadPanel';
import { useSettings } from '../../../context/SettingsContext';
import { Search, RotateCcw, Lock, Link2, MessageSquare, Image } from 'lucide-react';

interface AnalyzerInputPanelProps {
  inputMode: AnalyzerInputMode;
  onModeChange: (mode: AnalyzerInputMode) => void;
  inputText: string;
  maxChar: number;
  isLoading: boolean;
  onInputChange: (value: string) => void;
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
  onInputChange,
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
    <Card className="space-y-4">
      <div
        className="grid grid-cols-3 gap-1 p-1 rounded-control bg-surface-muted border border-hairline"
        role="group"
        aria-label={t('inputBoxTitle')}
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-pressed={inputMode === tab.id}
            onClick={() => onModeChange(tab.id)}
            className={`min-h-11 inline-flex items-center justify-center gap-1 px-1 py-1.5 rounded-badge text-xs sm:text-sm font-semibold transition-colors cursor-pointer focus-ring ${
              inputMode === tab.id
                ? 'bg-cta text-cta-ink'
                : 'text-ink-muted hover:text-ink hover:bg-surface-elevated'
            }`}
          >
            <span className="hidden shrink-0 min-[360px]:inline-flex" aria-hidden="true">
              {tab.icon}
            </span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {inputMode !== 'screenshot' && (
        <p className="flex items-start gap-2 text-sm text-ink-muted leading-relaxed">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
          <span>{t('privacyNoticeDesc')}</span>
        </p>
      )}

      {inputMode === 'screenshot' ? (
        <ScreenshotUploadPanel
          isParentBusy={isLoading}
          onImageChange={onClear}
          onExtracted={onScreenshotExtracted}
          onSwitchToText={() => onModeChange('text')}
        />
      ) : (
        <>
          <label htmlFor={inputMode === 'url' ? 'url-input' : 'message-input'} className="block text-sm font-semibold text-ink">
            {inputMode === 'url' ? t('urlInputLabel') : t('inputBoxTitle')}
          </label>
          {inputMode === 'url' ? (
            <input
              id="url-input"
              type="url"
              value={inputText}
              onChange={(e) => onInputChange(e.target.value.slice(0, maxChar))}
              onKeyDown={onKeyDown}
              maxLength={maxChar}
              placeholder={t('urlPlaceholder')}
              className="w-full p-3.5 rounded-control border border-hairline-strong bg-surface-muted text-ink placeholder:text-ink-muted text-base focus-ring transition-colors"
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
              className="w-full p-3.5 rounded-control border border-hairline-strong bg-surface-muted text-ink placeholder:text-ink-muted text-base leading-relaxed focus-ring transition-colors resize-y"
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
                className="min-h-10 text-ink-muted hover:text-risk-high-ink transition-colors inline-flex items-center gap-1 cursor-pointer focus-ring rounded px-2 py-1"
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
            <p className="text-xs text-ink-muted text-center">
              {inputMode === 'url' ? t('urlSafetyNote') : t('shortcutHint')}
            </p>
          </div>
        </>
      )}

      <div className="pt-3 border-t border-hairline flex items-start gap-2 text-xs text-ink-muted">
        <Lock className="w-3.5 h-3.5 text-ink-muted shrink-0 mt-0.5" aria-hidden="true" />
        <span>{inputMode === 'screenshot' ? t('screenshotPrivacyFooter') : t('privacyPill')}</span>
      </div>
    </Card>
  );
};
