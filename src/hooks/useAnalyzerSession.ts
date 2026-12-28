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
import { buildScreenshotText } from '../services/analyzer/visionClient';
import { useSettings } from '../context/SettingsContext';
import type { TranslationKey } from '../i18n/translations';

export const ANALYZER_MAX_CHAR = 10_000;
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
  const [errorKey, setErrorKey] = useState<TranslationKey | null>(null);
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
    setErrorKey(null);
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

      const lengthError =
        trimmed.length > ANALYZER_MAX_CHAR
          ? 'maxCharError'
          : engineMode === 'text' && trimmed.length < ANALYZER_MIN_TEXT_CHAR
            ? 'minCharError'
            : null;
      if (lengthError) {
        setErrorKey(lengthError);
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
        } catch {
          setErrorKey(engineMode === 'url' ? 'urlMinCharError' : 'analyzeFailedError');
          setUiState('error');
        }
      }, 280);
    },
    [inputMode, language, persistEntryIfEnabled, resetAnalysis]
  );

  const handleScreenshotExtracted = useCallback(
    (scan: ScreenshotScanResult) => {
      resetAnalysis();
      const combined = buildScreenshotText(scan);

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
    setInputMode('text');
    setInputText(initialText);
    onConsumeInitialText?.();
    if (initialText.trim().length >= ANALYZER_MIN_TEXT_CHAR) {
      runAnalysis(initialText, 'text', true);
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
    errorMessage: errorKey ? t(errorKey) : '',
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
