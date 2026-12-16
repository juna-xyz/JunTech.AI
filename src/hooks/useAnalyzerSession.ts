import { useState, useEffect, useRef, useCallback } from 'react';
import { AnalysisReport, AnalyzerInputMode, ScanHistoryEntry } from '../types';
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
  const [errorMessage, setErrorMessage] = useState('');
  const [history, setHistory] = useState<ScanHistoryEntry[]>(() => loadScanHistory());
  const scanTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (scanTimerRef.current) clearTimeout(scanTimerRef.current);
    };
  }, []);

  const runAnalysis = useCallback(
    (rawText: string, modeOverride?: AnalyzerInputMode, saveToHistory = true) => {
      const targetMode = modeOverride ?? inputMode;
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
      setUiState('loading');
      setErrorMessage('');

      scanTimerRef.current = setTimeout(() => {
        try {
          const localResult = analyzeMessageLocally(trimmed, language, { mode: targetMode });
          setReport(localResult);
          setAnalyzedText(trimmed);
          setAnalyzedMode(targetMode);
          setUiState('success');

          if (saveToHistory && historyEnabled) {
            setHistory(
              saveScanHistoryEntry({
                inputText: trimmed,
                mode: targetMode,
                riskLevel: localResult.riskLevel,
                indicatorCount: localResult.detectedIndicators.length,
                urlCount: localResult.detectedUrlCount,
                analyzedAt: localResult.analyzedAt,
              })
            );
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
    [historyEnabled, inputMode, language, t]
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
      setReport(analyzeMessageLocally(analyzedText, language, { mode: analyzedMode }));
    }
  }, [language, uiState, analyzedText, analyzedMode]);

  const handleModeChange = useCallback(
    (nextMode: AnalyzerInputMode) => {
      if (nextMode === inputMode) return;
      if (scanTimerRef.current) clearTimeout(scanTimerRef.current);
      setInputMode(nextMode);
      setInputText('');
      setErrorMessage('');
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
    setUiState('empty');
    setReport(null);
    setErrorMessage('');
  }, []);

  const handleSelectHistoryEntry = useCallback(
    (entry: ScanHistoryEntry) => {
      setInputMode(entry.mode);
      setInputText(entry.inputText);
      setErrorMessage('');
      runAnalysis(entry.inputText, entry.mode, false);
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
    errorMessage,
    history,
    runAnalysis,
    handleModeChange,
    handleSelectSample,
    handleClear,
    handleSelectHistoryEntry,
    handleDeleteHistory,
    handleClearHistory,
  };
}
