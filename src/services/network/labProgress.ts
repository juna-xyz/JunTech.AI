import { LAB_SCENARIOS } from './cliSimulator.ts';
import type { LabId } from './labTypes.ts';

const PROGRESS_KEY = 'juntech_network_progress';

const isLabId = (value: unknown): value is LabId => LAB_SCENARIOS.some((lab) => lab.id === value);

export function loadProgress(): LabId[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(PROGRESS_KEY) ?? '[]');
    return Array.isArray(parsed) ? Array.from(new Set(parsed.filter(isLabId))) : [];
  } catch {
    return [];
  }
}

export function saveSolved(id: LabId): LabId[] {
  const solved = Array.from(new Set([...loadProgress(), id]));
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(solved));
  } catch {
    // Blocked or full storage only costs the saved result, not the current visit.
  }
  return solved;
}

export function clearProgress(): void {
  try {
    localStorage.removeItem(PROGRESS_KEY);
  } catch {
    // Blocked storage holds nothing to remove.
  }
}

/** Searches onwards from the given lab, then wraps to the start of the list. */
export function findUnsolved(solved: LabId[], after?: LabId) {
  const start = LAB_SCENARIOS.findIndex((lab) => lab.id === after) + 1;
  const ordered = [...LAB_SCENARIOS.slice(start), ...LAB_SCENARIOS.slice(0, start)];
  return ordered.find((lab) => lab.id !== after && !solved.includes(lab.id));
}
