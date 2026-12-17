import { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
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
  const scanTimerRef = useRef<ReturnType<typeof setTimeout>>();
  const historyEnabledRef = useRef(historyEnabled);

  useLayoutEffect(() => {
    historyEnabledRef.current = historyEnabled;
  }, [historyEnabled]);

  useLayoutEffect(() => () => clearTimeout(scanTimerRef.current), []);

  const resetAnalysis = useCallback(() => {
    clearTimeout(scanTimerRef.current);
    scanTimerRef.current = undefined;
    setAnalyzedText('');
    setScreenshotMeta(null);
    setUiState('empty');
    setReport(null);
    setErrorMessage('');
  }, []);

  const persistEntryIfEnabled = useCallback(
    (text: string, mode: AnalyzerInputMode, result: AnalysisReport) => {
      if (!historyEnabledRef.current) return;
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
    []
  );

  const runAnalysis = useCallback(
    (rawText: string, modeOverride?: AnalyzerInputMode, saveToHistory = true) => {
      const targetMode = modeOverride ?? inputMode;
      const engineMode = targetMode === 'url' ? 'url' : 'text';
      const trimmed = rawText.trim();
      resetAnalysis();

      if (engineMode === 'text' && trimmed.length < ANALYZER_MIN_TEXT_CHAR) {
        setErrorMessage(t('minCharError'));
        setUiState('error');
        return;
      }

      setUiState('loading');

      scanTimerRef.current = setTimeout(() => {
        scanTimerRef.current = undefined;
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
    [inputMode, language, persistEntryIfEnabled, resetAnalysis, t]
  );

  const handleScreenshotExtracted = useCallback(
    (scan: ScreenshotScanResult) => {
      resetAnalysis();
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
      setUiState('success');
      persistEntryIfEnabled(combined, 'screenshot', localResult);
    },
    [language, persistEntryIfEnabled, resetAnalysis]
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
      resetAnalysis();
    }
  }, [initialText, onConsumeInitialText, resetAnalysis, runAnalysis]);

  useEffect(() => {
    if (uiState === 'success' && analyzedText) {
      const engineMode = analyzedMode === 'url' ? 'url' : 'text';
      setReport(analyzeMessageLocally(analyzedText, language, { mode: engineMode }));
    }
  }, [language, uiState, analyzedText, analyzedMode]);

  const handleInputChange = useCallback((text: string) => {
    resetAnalysis();
    setInputText(text);
  }, [resetAnalysis]);

  const handleClear = useCallback(() => {
    handleInputChange('');
  }, [handleInputChange]);

  const handleModeChange = useCallback(
    (nextMode: AnalyzerInputMode) => {
      if (nextMode === inputMode) return;
      setInputMode(nextMode);
      handleClear();
    },
    [handleClear, inputMode]
  );

  const handleSelectSample = useCallback(
    (sampleText: string) => {
      setInputText(sampleText);
      runAnalysis(sampleText, inputMode, true);
    },
    [inputMode, runAnalysis]
  );

  const handleSelectHistoryEntry = useCallback(
    (entry: ScanHistoryEntry) => {
      const replayMode: AnalyzerInputMode = entry.mode === 'url' ? 'url' : 'text';
      setInputMode(replayMode);
      setInputText(entry.inputText);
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
    setInputText: handleInputChange,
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
