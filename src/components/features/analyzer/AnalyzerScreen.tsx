import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AnalysisReport } from '../../../types';
import { analyzeMessageLocally, getSampleMessages } from '../../../services/analyzer/heuristicEngine';
import { useSettings } from '../../../context/SettingsContext';
import { Button } from '../../ui/Button';
import { Card } from '../../ui/Card';
import { AnalyzerInputPanel } from './AnalyzerInputPanel';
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
  const { t, language } = useSettings();
  const sampleList = getSampleMessages(language);

  const [inputText, setInputText] = useState('');
  const [analyzedText, setAnalyzedText] = useState('');
  const [uiState, setUiState] = useState<'empty' | 'loading' | 'error' | 'success'>('empty');
  const [report, setReport] = useState<AnalysisReport | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const scanTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const MAX_CHAR = 2000;
  const MIN_CHAR = 10;

  useEffect(() => {
    return () => {
      if (scanTimerRef.current) clearTimeout(scanTimerRef.current);
    };
  }, []);

  const runAnalysis = useCallback(
    (rawText: string) => {
      const trimmed = rawText.trim();
      if (trimmed.length < MIN_CHAR) {
        setErrorMessage(t('minCharError'));
        setUiState('error');
        return;
      }

      if (scanTimerRef.current) clearTimeout(scanTimerRef.current);
      setUiState('loading');
      setErrorMessage('');

      scanTimerRef.current = setTimeout(() => {
        try {
          const localResult = analyzeMessageLocally(trimmed, language);
          setReport(localResult);
          setAnalyzedText(trimmed);
          setUiState('success');
        } catch (err: unknown) {
          const message =
            err instanceof Error
              ? err.message
              : language === 'en'
                ? 'An error occurred while analyzing the message.'
                : 'Terjadi kendala saat menganalisis pesan.';
          setErrorMessage(message);
          setUiState('error');
        }
      }, 320);
    },
    [language, t]
  );

  useEffect(() => {
    if (!initialText) return;
    const clipped = initialText.slice(0, MAX_CHAR);
    setInputText(clipped);
    onConsumeInitialText?.();
    if (clipped.trim().length >= MIN_CHAR) {
      runAnalysis(clipped);
    } else {
      setUiState('empty');
      setReport(null);
    }
  }, [initialText, onConsumeInitialText, runAnalysis]);

  useEffect(() => {
    if (uiState === 'success' && analyzedText) {
      setReport(analyzeMessageLocally(analyzedText, language));
    }
  }, [language, uiState, analyzedText]);

  const handleSelectSample = (sampleText: string) => {
    setInputText(sampleText);
    setErrorMessage('');
    runAnalysis(sampleText);
  };

  const handleClear = () => {
    if (scanTimerRef.current) clearTimeout(scanTimerRef.current);
    setInputText('');
    setAnalyzedText('');
    setUiState('empty');
    setReport(null);
    setErrorMessage('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && uiState !== 'loading') {
      e.preventDefault();
      runAnalysis(inputText);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2 border-b border-hairline pb-5">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[11px] font-bold uppercase tracking-wider text-cyan px-2.5 py-0.5 rounded-badge bg-cyan-soft border border-cyan-border">
            {t('analyzerBadge')}
          </span>
          <span className="text-xs text-ink-muted">{t('analyzerSubtitle')}</span>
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
            <span className="w-2 h-2 rounded-full bg-cyan animate-cg-pulse" aria-hidden="true" />
            <span>{t('engineStatusPill')}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <AnalyzerInputPanel
          inputText={inputText}
          maxChar={MAX_CHAR}
          isLoading={uiState === 'loading'}
          sampleList={sampleList}
          onInputChange={setInputText}
          onSelectSample={handleSelectSample}
          onAnalyze={() => runAnalysis(inputText)}
          onClear={handleClear}
          onKeyDown={handleKeyDown}
        />

        <section aria-label={t('evidenceStatusTitle')} className="lg:col-span-7">
          {uiState === 'empty' && (
            <Card variant="muted" className="text-center py-14 px-6 space-y-3">
              <div className="w-12 h-12 rounded-control bg-surface border border-hairline-strong flex items-center justify-center mx-auto shadow-subtle">
                <FileText className="w-6 h-6 text-cyan" aria-hidden="true" />
              </div>
              <h2 className="text-base font-bold text-ink">{t('emptyTitle')}</h2>
              <p className="text-xs text-ink-muted max-w-md mx-auto leading-relaxed">
                {t('emptyDesc')}
              </p>
            </Card>
          )}

          {uiState === 'loading' && (
            <Card className="p-6 space-y-4 relative overflow-hidden">
              <div className="relative h-1 w-full rounded-full bg-surface-muted overflow-hidden">
                <div className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-cyan to-transparent animate-cg-scan-beam" />
              </div>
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
                <p className="text-xs font-bold text-cyan">{t('loadingTitle')}</p>
                <p className="text-[11px] text-ink-muted">{t('loadingDesc')}</p>
              </div>
            </Card>
          )}

          {uiState === 'error' && (
            <Card className="border-risk-high-border bg-risk-high-soft space-y-3" role="alert">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-risk-high shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1">
                  <h2 className="text-sm font-bold text-risk-high">{t('errorTitle')}</h2>
                  <p className="text-xs text-ink-secondary leading-relaxed">{errorMessage}</p>
                </div>
              </div>
              <Button variant="outline" size="sm" onClick={() => setUiState('empty')}>
                {t('dismissBtn')}
              </Button>
            </Card>
          )}

          {uiState === 'success' && report && (
            <EvidenceReportView report={report} analyzedText={analyzedText} />
          )}
        </section>
      </div>
    </div>
  );
};
