import React from 'react';
import { getSampleMessages } from '../../../services/analyzer/heuristicEngine';
import { useAnalyzerSession, ANALYZER_MAX_CHAR } from '../../../hooks/useAnalyzerSession';
import { useSettings } from '../../../context/SettingsContext';
import { Button } from '../../ui/Button';
import { Card } from '../../ui/Card';
import { AnalyzerInputPanel } from './AnalyzerInputPanel';
import { ScanHistoryPanel } from './ScanHistoryPanel';
import { EvidenceReportView } from './EvidenceReportView';
import { FileText, AlertCircle } from 'lucide-react';

interface AnalyzerScreenProps {
  initialText?: string | null;
  onConsumeInitialText?: () => void;
}

export const AnalyzerScreen: React.FC<AnalyzerScreenProps> = ({
  initialText,
  onConsumeInitialText,
}) => {
  const { t, language, historyEnabled } = useSettings();
  const sampleList = getSampleMessages(language);

  const {
    inputMode,
    inputText,
    setInputText,
    analyzedText,
    uiState,
    setUiState,
    report,
    screenshotMeta,
    errorMessage,
    history,
    runAnalysis,
    handleScreenshotExtracted,
    handleModeChange,
    handleSelectSample,
    handleClear,
    handleSelectHistoryEntry,
    handleDeleteHistory,
    handleClearHistory,
  } = useAnalyzerSession(initialText, onConsumeInitialText);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement | HTMLInputElement>) => {
    const isUrlEnter = inputMode === 'url' && e.key === 'Enter';
    const isTextShortcut = (e.ctrlKey || e.metaKey) && e.key === 'Enter';
    if ((isUrlEnter || isTextShortcut) && uiState !== 'loading') {
      e.preventDefault();
      runAnalysis(inputText, inputMode, true);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2 border-b border-hairline pb-5">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-semibold uppercase tracking-wider text-accent">
            {t('analyzerBadge')}
          </span>
          <span className="text-xs text-ink-muted">· {t('analyzerSubtitle')}</span>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-ink tracking-tight">
              {t('analyzerHeading')}
            </h1>
            <p className="text-xs sm:text-sm text-ink-muted mt-1 leading-relaxed max-w-2xl">
              {t('analyzerDesc')}
            </p>
          </div>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-control bg-surface border border-hairline text-xs font-medium text-ink-secondary shrink-0 shadow-subtle">
            <span className="w-2 h-2 rounded-full bg-risk-low" aria-hidden="true" />
            <span>{t('engineStatusPill')}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside aria-label={t('inputBoxTitle')} className="lg:col-span-5 space-y-4">
          <AnalyzerInputPanel
            inputMode={inputMode}
            onModeChange={handleModeChange}
            inputText={inputText}
            maxChar={ANALYZER_MAX_CHAR}
            isLoading={uiState === 'loading'}
            sampleList={sampleList}
            onInputChange={setInputText}
            onSelectSample={handleSelectSample}
            onAnalyze={() => runAnalysis(inputText, inputMode, true)}
            onClear={handleClear}
            onScreenshotExtracted={handleScreenshotExtracted}
            onKeyDown={handleKeyDown}
          />
          <ScanHistoryPanel
            entries={history}
            historyEnabled={historyEnabled}
            onSelectEntry={handleSelectHistoryEntry}
            onDeleteEntry={handleDeleteHistory}
            onClearAll={handleClearHistory}
          />
        </aside>

        <section aria-label={t('evidenceStatusTitle')} className="lg:col-span-7">
          {uiState === 'empty' && (
            <Card variant="muted" className="text-center py-14 px-6 space-y-3">
              <div className="w-12 h-12 rounded-control bg-surface border border-hairline-strong flex items-center justify-center mx-auto shadow-subtle">
                <FileText className="w-6 h-6 text-brand" aria-hidden="true" />
              </div>
              <h2 className="text-base font-bold text-ink">{t('emptyTitle')}</h2>
              <p className="text-xs text-ink-muted max-w-md mx-auto leading-relaxed">
                {t('emptyDesc')}
              </p>
            </Card>
          )}

          {uiState === 'loading' && (
            <Card className="p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-hairline">
                <div className="h-5 bg-surface-elevated rounded w-1/3 animate-pulse" />
                <div className="h-6 bg-surface-elevated rounded-badge w-28 animate-pulse" />
              </div>
              <div className="h-24 bg-surface-muted rounded-control animate-pulse" />
              <div className="grid grid-cols-2 gap-3">
                <div className="h-16 bg-surface-muted rounded-control animate-pulse" />
                <div className="h-16 bg-surface-muted rounded-control animate-pulse" />
              </div>
              <div className="text-center space-y-1 pt-2">
                <p className="text-xs font-bold text-accent">{t('loadingTitle')}</p>
                <p className="text-[11px] text-ink-muted">{t('loadingDesc')}</p>
              </div>
            </Card>
          )}

          {uiState === 'error' && (
            <Card className="border-risk-high-border bg-risk-high-soft space-y-3" role="alert">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-risk-high shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1">
                  <h2 className="text-sm font-bold text-risk-high-ink">{t('errorTitle')}</h2>
                  <p className="text-xs text-ink-secondary leading-relaxed">{errorMessage}</p>
                </div>
              </div>
              <Button variant="outline" size="sm" onClick={() => setUiState('empty')}>
                {t('dismissBtn')}
              </Button>
            </Card>
          )}

          {uiState === 'success' && report && (
            <EvidenceReportView
              report={report}
              analyzedText={analyzedText}
              screenshotMeta={screenshotMeta}
            />
          )}
        </section>
      </div>
    </div>
  );
};
