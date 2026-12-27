import React, { useState, useRef, useEffect } from 'react';
import { AnalysisReport } from '../../../types';
import {
  GeminiCallStatus,
  GeminiExplanation,
  GeminiApiError,
  explainWithGemini,
  getCachedExplanation,
} from '../../../services/analyzer/geminiClient';
import { Card } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { LocalFallbackExplanationCard } from './LocalFallbackExplanationCard';
import { AiResultCard } from './AiResultCard';
import { useSettings } from '../../../context/SettingsContext';
import { Sparkles, Loader2, AlertTriangle, WifiOff, ExternalLink } from 'lucide-react';

interface AiExplanationPanelProps {
  report: AnalysisReport;
  analyzedText: string;
}

export const AiExplanationPanel: React.FC<AiExplanationPanelProps> = ({
  report,
  analyzedText,
}) => {
  const { t, language } = useSettings();
  const [aiStatus, setAiStatus] = useState<GeminiCallStatus>('idle');
  const [aiResult, setAiResult] = useState<GeminiExplanation | null>(null);
  const [aiError, setAiError] = useState<string>('');
  const [aiPanelOpen, setAiPanelOpen] = useState(true);
  const [cooldownSeconds, setCooldownSeconds] = useState<number>(0);
  const [isRateLimited, setIsRateLimited] = useState<boolean>(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = setInterval(() => {
      setCooldownSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldownSeconds]);

  useEffect(() => {
    abortRef.current?.abort();
    const cached = getCachedExplanation(report, language, analyzedText);
    if (cached) {
      setAiResult(cached);
      setAiStatus('success');
      setAiError('');
    } else {
      setAiStatus('idle');
      setAiResult(null);
      setAiError('');
    }
  }, [report, analyzedText, language]);

  const handleConsentAndCall = async (forceRefresh = false) => {
    if (cooldownSeconds > 0) return;

    setAiError('');
    setAiStatus('loading');
    setAiPanelOpen(true);
    setIsRateLimited(false);

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const result = await explainWithGemini(report, controller.signal, language, {
        forceRefresh,
        originalText: analyzedText,
      });

      if (result === null) {
        setAiStatus('unavailable');
      } else {
        setAiResult(result);
        setAiStatus('success');
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') return;
      const is429 =
        (err instanceof GeminiApiError && err.isRateLimit) ||
        (err instanceof Error && err.message.includes('429'));

      if (is429) {
        setIsRateLimited(true);
        setCooldownSeconds(15);
      }

      setAiError(
        err instanceof Error
          ? err.message
          : language === 'en'
            ? 'Unexpected error while contacting Gemini AI.'
            : 'Terjadi kesalahan saat menghubungi Gemini AI.'
      );
      setAiStatus('error');
    }
  };

  const handleReset = () => {
    abortRef.current?.abort();
    setAiStatus('idle');
    setAiResult(null);
    setAiError('');
  };

  return (
    <div className="border-t-2 border-dashed border-hairline-strong pt-6 space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-ink-muted shrink-0" aria-hidden="true" />
          <h3 className="text-xs font-bold text-ink uppercase tracking-wider">{t('aiTitle')}</h3>
        </div>
        <span className="text-[11px] text-ink-muted font-medium bg-surface-muted px-2.5 py-0.5 rounded-badge border border-hairline">
          {t('aiOptional')}
        </span>
      </div>

      {aiStatus === 'idle' && (
        <Card variant="surface" className="border-hairline-strong space-y-3.5">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-control bg-surface-elevated border border-hairline flex items-center justify-center shrink-0 mt-0.5">
              <Sparkles className="w-4 h-4 text-ink-muted" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <p className="text-xs sm:text-sm font-bold text-ink">{t('aiConsentPrompt')}</p>
              <p className="text-xs text-ink-secondary leading-relaxed">{t('aiConsentDesc')}</p>
              <p className="text-[11px] text-ink-muted leading-relaxed">{t('aiConsentWarning')}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <Button variant="primary" size="sm" onClick={() => handleConsentAndCall(false)}>
              <Sparkles className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" />
              <span>{t('aiExplainBtn')}</span>
            </Button>
            <a
              href="https://policies.google.com/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-control border border-hairline bg-surface text-xs text-ink-muted hover:text-accent transition-colors focus-ring"
            >
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('privacyPolicy')}</span>
            </a>
          </div>
        </Card>
      )}

      {aiStatus === 'loading' && (
        <Card className="flex items-center gap-3 py-5">
          <Loader2 className="w-5 h-5 text-brand animate-spin shrink-0" aria-hidden="true" />
          <div className="space-y-0.5 min-w-0 flex-1">
            <p className="text-xs font-bold text-ink">{t('aiLoading')}</p>
            <p className="text-[11px] text-ink-muted">{t('aiLoadingSub')}</p>
          </div>
          <Button variant="ghost" size="sm" onClick={handleReset}>
            {t('cancelBtn')}
          </Button>
        </Card>
      )}

      {aiStatus === 'unavailable' && (
        <Card variant="muted" className="space-y-2.5">
          <div className="flex items-start gap-3">
            <WifiOff className="w-4 h-4 text-ink-muted shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <p className="text-xs font-bold text-ink">{t('aiUnavailable')}</p>
              <p className="text-xs text-ink-muted leading-relaxed">{t('aiUnavailableDesc')}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-semibold text-accent hover:underline cursor-pointer focus-ring rounded"
          >
            {t('aiBack')}
          </button>
        </Card>
      )}

      {aiStatus === 'error' && (
        <Card className="border-risk-medium-border bg-risk-medium-soft/60 space-y-2.5">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-4 h-4 text-risk-medium shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <p className="text-xs font-bold text-ink">{t('aiErrorTitle')}</p>
              <p className="text-xs text-ink-secondary leading-relaxed">{aiError}</p>
              {isRateLimited && (
                <p className="text-xs text-risk-medium-ink font-medium leading-relaxed">
                  {t('rateLimitCooldownText')}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3 pt-1">
            <Button
              variant="outline"
              size="sm"
              disabled={cooldownSeconds > 0}
              onClick={() => handleConsentAndCall(true)}
            >
              {cooldownSeconds > 0
                ? t('retryInCooldown').replace('{seconds}', String(cooldownSeconds))
                : t('retryBtn')}
            </Button>
            <Button variant="ghost" size="sm" onClick={handleReset}>
              {t('cancelBtn')}
            </Button>
          </div>
        </Card>
      )}

      {(aiStatus === 'error' || aiStatus === 'unavailable') && (
        <LocalFallbackExplanationCard report={report} />
      )}

      {aiResult && (aiStatus === 'success' || aiStatus === 'error' || aiStatus === 'loading') && (
        <AiResultCard
          aiResult={aiResult}
          aiStatus={aiStatus}
          aiPanelOpen={aiPanelOpen}
          cooldownSeconds={cooldownSeconds}
          onTogglePanel={() => setAiPanelOpen((p) => !p)}
          onRegenerate={() => handleConsentAndCall(true)}
          onReset={handleReset}
        />
      )}
    </div>
  );
};
