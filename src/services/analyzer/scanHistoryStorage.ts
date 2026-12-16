import type { AnalyzerInputMode, RiskLevel, ScanHistoryEntry } from '../../types/index.ts';

const HISTORY_STORAGE_KEY = 'juntech_scan_history';
const HISTORY_ENABLED_KEY = 'juntech_history_enabled';
const MAX_HISTORY_ITEMS = 10;

function isValidRiskLevel(value: unknown): value is RiskLevel {
  return value === 'LOW' || value === 'MEDIUM' || value === 'HIGH';
}

function isValidMode(value: unknown): value is AnalyzerInputMode {
  return value === 'text' || value === 'url' || value === 'screenshot';
}

function parseEntry(raw: unknown): ScanHistoryEntry | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (
    typeof obj.id !== 'string' ||
    typeof obj.preview !== 'string' ||
    typeof obj.inputText !== 'string' ||
    !isValidMode(obj.mode) ||
    !isValidRiskLevel(obj.riskLevel) ||
    typeof obj.indicatorCount !== 'number' ||
    typeof obj.urlCount !== 'number' ||
    typeof obj.analyzedAt !== 'string' ||
    typeof obj.createdAt !== 'number'
  ) {
    return null;
  }
  return {
    id: obj.id,
    preview: obj.preview,
    inputText: obj.inputText,
    mode: obj.mode,
    riskLevel: obj.riskLevel,
    indicatorCount: obj.indicatorCount,
    urlCount: obj.urlCount,
    analyzedAt: obj.analyzedAt,
    createdAt: obj.createdAt,
  };
}

export function loadHistoryEnabled(): boolean {
  try {
    const saved = localStorage.getItem(HISTORY_ENABLED_KEY);
    if (saved === 'false') return false;
  } catch {
    return true;
  }
  return true;
}

export function saveHistoryEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(HISTORY_ENABLED_KEY, String(enabled));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function loadScanHistory(): ScanHistoryEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(parseEntry)
      .filter((item): item is ScanHistoryEntry => item !== null)
      .slice(0, MAX_HISTORY_ITEMS);
  } catch {
    return [];
  }
}

function persistHistory(entries: ScanHistoryEntry[]): void {
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(entries.slice(0, MAX_HISTORY_ITEMS)));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function saveScanHistoryEntry(
  input: Omit<ScanHistoryEntry, 'id' | 'createdAt' | 'preview'>
): ScanHistoryEntry[] {
  const existing = loadScanHistory();
  const normalizedInput = input.inputText.trim().replace(/\s+/g, ' ');
  const latest = existing[0];
  if (
    latest &&
    latest.mode === input.mode &&
    latest.inputText.trim().replace(/\s+/g, ' ') === normalizedInput
  ) {
    return existing;
  }

  const preview =
    normalizedInput.length > 76 ? `${normalizedInput.slice(0, 73)}...` : normalizedInput;

  const entry: ScanHistoryEntry = {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    preview,
    inputText: input.inputText,
    mode: input.mode,
    riskLevel: input.riskLevel,
    indicatorCount: input.indicatorCount,
    urlCount: input.urlCount,
    analyzedAt: input.analyzedAt,
    createdAt: Date.now(),
  };

  const next = [entry, ...existing].slice(0, MAX_HISTORY_ITEMS);
  persistHistory(next);
  return next;
}

export function deleteScanHistoryEntry(id: string): ScanHistoryEntry[] {
  const next = loadScanHistory().filter((item) => item.id !== id);
  persistHistory(next);
  return next;
}

export function clearScanHistory(): ScanHistoryEntry[] {
  try {
    localStorage.removeItem(HISTORY_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  return [];
}
