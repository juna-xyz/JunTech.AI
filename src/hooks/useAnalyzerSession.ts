import { useState, useEffect, useRef, useCallback } from 'react';
import type {
  AnalysisReport,
  AnalyzerInputMode,
  ScanHistoryEntry,
  ScreenshotScanResult,
} from '../types';
import { analyzeMessageLocally } from '../services/analyzer/heuristicEngine';
import {
  loadScanHistory,
  saveScanHistoryEntry,
  deleteScanHistoryEntry,
  clearScanHistory,
} from '../services/analyzer/scanHistoryStorage';
import { useSettings } from '../context/SettingsContext';

export const ANALYZER_MAX_CHAR = 2000;
const ANALYZER_MIN_TEXT_CHAR = 10;

export function useAnalyzerSession(
  initialText?: string | null,
  onConsumeInitialText?: () => void
) {
  const { t, language, historyEnabled } = useSettings();

  const [inputMode, setInputMode] = useState<AnalyzerInputMode>('text');
  const [inputText, setInputText] = useState('');
  const [analyzedText, setAnalyzedText] = useState('');
  const [analyzedMode, setAnalyzedMode] = useState<AnalyzerInputMode>('text');
  const [uiState, setUiState] = useState<'empty' | 'loading' | 'error' | 'success'>('empty');
  const [report, setReport] = useState<AnalysisReport | null>(null);
  const [screenshotMeta, setScreenshotMeta] = useState<ScreenshotScanResult | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [history, setHistory] = useState<ScanHistoryEntry[]>(() => loadScanHistory());
  const scanTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (scanTimerRef.current) clearTimeout(scanTimerRef.current);
    };
  }, []);

  const persistEntryIfEnabled = useCallback(
    (text: string, mode: AnalyzerInputMode, result: AnalysisReport) => {
      if (!historyEnabled) return;
      setHistory(
        saveScanHistoryEntry({
          inputText: text,
          mode,
          riskLevel: result.riskLevel,
          indicatorCount: result.detectedIndicators.length,
          urlCount: result.detectedUrlCount,
          analyzedAt: result.analyzedAt,
        })
      );
    },
    [historyEnabled]
  );

  const runAnalysis = useCallback(
    (rawText: string, modeOverride?: AnalyzerInputMode, saveToHistory = true) => {
      const targetMode = modeOverride ?? inputMode;
      const engineMode = targetMode === 'url' ? 'url' : 'text';
      const trimmed = rawText.trim();

      if (targetMode === 'url') {
        if (trimmed.length < 4 || !trimmed.includes('.')) {
          setErrorMessage(t('urlMinCharError'));
          setUiState('error');
          return;
        }
      } else if (trimmed.length < ANALYZER_MIN_TEXT_CHAR) {
        setErrorMessage(t('minCharError'));
        setUiState('error');
        return;
      }

      if (scanTimerRef.current) clearTimeout(scanTimerRef.current);
      setScreenshotMeta(null);
      setUiState('loading');
      setErrorMessage('');

      scanTimerRef.current = setTimeout(() => {
        try {
          const localResult = analyzeMessageLocally(trimmed, language, { mode: engineMode });
          setReport(localResult);
          setAnalyzedText(trimmed);
          setAnalyzedMode(targetMode);
          setUiState('success');
          if (saveToHistory) {
            persistEntryIfEnabled(trimmed, targetMode, localResult);
          }
        } catch (err: unknown) {
          const fallbackMsg =
            language === 'en'
              ? 'An error occurred while analyzing the message.'
              : 'Terjadi kendala saat menganalisis pesan.';
          setErrorMessage(err instanceof Error ? err.message : fallbackMsg);
          setUiState('error');
        }
      }, 280);
    },
    [inputMode, language, persistEntryIfEnabled, t]
  );

  const handleScreenshotExtracted = useCallback(
    (scan: ScreenshotScanResult) => {
      if (scanTimerRef.current) clearTimeout(scanTimerRef.current);
      const header = scan.senderHeader?.trim();
      const body = scan.extractedText.trim();
      const needsHeader =
        Boolean(header) && !body.toLowerCase().includes((header as string).toLowerCase());
      const combined = (needsHeader ? `[${header}] ${body}` : body).slice(0, ANALYZER_MAX_CHAR);

      const localResult = analyzeMessageLocally(combined, language, { mode: 'text' });
      setScreenshotMeta(scan);
      setInputText(combined);
      setAnalyzedText(combined);
      setAnalyzedMode('screenshot');
      setReport(localResult);
      setErrorMessage('');
      setUiState('success');
      persistEntryIfEnabled(combined, 'screenshot', localResult);
    },
    [language, persistEntryIfEnabled]
  );

  useEffect(() => {
    if (!initialText) return;
    const clipped = initialText.slice(0, ANALYZER_MAX_CHAR);
    setInputMode('text');
    setInputText(clipped);
    onConsumeInitialText?.();
    if (clipped.trim().length >= ANALYZER_MIN_TEXT_CHAR) {
      runAnalysis(clipped, 'text', true);
    } else {
      setUiState('empty');
      setReport(null);
    }
  }, [initialText, onConsumeInitialText, runAnalysis]);

  useEffect(() => {
    if (uiState === 'success' && analyzedText) {
      const engineMode = analyzedMode === 'url' ? 'url' : 'text';
      setReport(analyzeMessageLocally(analyzedText, language, { mode: engineMode }));
    }
  }, [language, uiState, analyzedText, analyzedMode]);

  const handleModeChange = useCallback(
    (nextMode: AnalyzerInputMode) => {
      if (nextMode === inputMode) return;
      if (scanTimerRef.current) clearTimeout(scanTimerRef.current);
      setInputMode(nextMode);
      setInputText('');
      setErrorMessage('');
      setScreenshotMeta(null);
      setUiState('empty');
      setReport(null);
    },
    [inputMode]
  );

  const handleSelectSample = useCallback(
    (sampleText: string) => {
      setInputText(sampleText);
      setErrorMessage('');
      runAnalysis(sampleText, inputMode, true);
    },
    [inputMode, runAnalysis]
  );

  const handleClear = useCallback(() => {
    if (scanTimerRef.current) clearTimeout(scanTimerRef.current);
    setInputText('');
    setAnalyzedText('');
    setScreenshotMeta(null);
    setUiState('empty');
    setReport(null);
    setErrorMessage('');
  }, []);

  const handleSelectHistoryEntry = useCallback(
    (entry: ScanHistoryEntry) => {
      const replayMode: AnalyzerInputMode = entry.mode === 'url' ? 'url' : 'text';
      setInputMode(replayMode);
      setInputText(entry.inputText);
      setErrorMessage('');
      runAnalysis(entry.inputText, replayMode, false);
    },
    [runAnalysis]
  );

  const handleDeleteHistory = useCallback((id: string) => {
    setHistory(deleteScanHistoryEntry(id));
  }, []);

  const handleClearHistory = useCallback(() => {
    setHistory(clearScanHistory());
  }, []);

  return {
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
  };
}
