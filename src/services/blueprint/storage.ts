import type {
  BlueprintAgent,
  BlueprintKeys,
  BlueprintSkill,
  BlueprintStackEntry,
  BlueprintState,
  SkillCategory,
} from '../../types/index.ts';
import { BLUEPRINT_PRESETS, createBlueprint } from './presets.ts';

export const DRAFT_KEY = 'juntech_blueprint_draft';
const HISTORY_KEY = 'juntech_blueprint_history';
export const KEYS_KEY = 'juntech_blueprint_keys';

export const LIMITS = {
  history: 10,
  customSkills: 20,
  customRules: 7,
  idea: 3000,
  shortText: 120,
  longText: 1000,
  listItem: 500,
  listItems: 50,
  stack: 12,
  key: 300,
} as const;

const AGENTS: BlueprintAgent[] = ['claude-code', 'antigravity', 'cursor', 'codex'];
const CATEGORIES: SkillCategory[] = ['engineering', 'design', 'qa'];
const EMPTY_KEYS: BlueprintKeys = { gemini: '', context7: '' };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isStringList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function parseList(value: string[]): string[] {
  return value.slice(0, LIMITS.listItems).map((item) => item.slice(0, LIMITS.listItem));
}

function parseStackEntry(raw: unknown): BlueprintStackEntry | null {
  if (!isRecord(raw)) return null;
  if (typeof raw.id !== 'string' || typeof raw.name !== 'string' || typeof raw.role !== 'string') {
    return null;
  }
  return {
    id: raw.id,
    name: raw.name.slice(0, LIMITS.shortText),
    role: raw.role.slice(0, LIMITS.shortText),
    ...(typeof raw.libraryId === 'string' ? { libraryId: raw.libraryId } : {}),
    ...(typeof raw.version === 'string' ? { version: raw.version.slice(0, LIMITS.shortText) } : {}),
  };
}

function parseCustomSkill(raw: unknown): BlueprintSkill | null {
  if (!isRecord(raw)) return null;
  const category = CATEGORIES.find((item) => item === raw.category);
  if (typeof raw.id !== 'string' || typeof raw.name !== 'string' || !category || !isStringList(raw.rules)) {
    return null;
  }
  return {
    id: raw.id,
    name: raw.name.slice(0, LIMITS.shortText),
    category,
    isCustom: true,
    summary: typeof raw.summary === 'string' ? raw.summary.slice(0, LIMITS.shortText) : '',
    rules: parseList(raw.rules).slice(0, LIMITS.customRules),
  };
}

function parseState(raw: unknown): BlueprintState | null {
  if (!isRecord(raw)) return null;
  const agent = AGENTS.find((item) => item === raw.agent);
  if (
    !agent ||
    typeof raw.id !== 'string' ||
    typeof raw.updatedAt !== 'string' ||
    (raw.outputLang !== 'id' && raw.outputLang !== 'en') ||
    typeof raw.presetId !== 'string' ||
    typeof raw.projectName !== 'string' ||
    typeof raw.idea !== 'string' ||
    typeof raw.goal !== 'string' ||
    typeof raw.users !== 'string' ||
    typeof raw.lookAndFeel !== 'string' ||
    !isStringList(raw.features) ||
    !isStringList(raw.outOfScope) ||
    !isStringList(raw.constraints) ||
    !isStringList(raw.enabledSkillIds) ||
    !Array.isArray(raw.stack) ||
    !Array.isArray(raw.customSkills) ||
    typeof raw.includeContext7 !== 'boolean' ||
    typeof raw.askFirst !== 'boolean'
  ) {
    return null;
  }
  return {
    id: raw.id,
    updatedAt: raw.updatedAt,
    outputLang: raw.outputLang,
    agent,
    presetId: raw.presetId,
    projectName: raw.projectName.slice(0, LIMITS.shortText),
    idea: raw.idea.slice(0, LIMITS.idea),
    goal: raw.goal.slice(0, LIMITS.longText),
    users: raw.users.slice(0, LIMITS.longText),
    lookAndFeel: raw.lookAndFeel.slice(0, LIMITS.longText),
    features: parseList(raw.features),
    outOfScope: parseList(raw.outOfScope),
    constraints: parseList(raw.constraints),
    stack: raw.stack
      .map(parseStackEntry)
      .filter((entry): entry is BlueprintStackEntry => entry !== null)
      .slice(0, LIMITS.stack),
    enabledSkillIds: raw.enabledSkillIds,
    customSkills: raw.customSkills
      .map(parseCustomSkill)
      .filter((skill): skill is BlueprintSkill => skill !== null)
      .slice(0, LIMITS.customSkills),
    includeContext7: raw.includeContext7,
    askFirst: raw.askFirst,
  };
}

/** Reads one entry. Data that cannot be used is removed so the next visit starts clean. */
function read<T>(key: string, parse: (value: unknown) => T | null): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    let parsed: T | null = null;
    try {
      parsed = parse(JSON.parse(raw) as unknown);
    } catch {
      // Not JSON: handled as unusable below
    }
    if (parsed === null) localStorage.removeItem(key);
    return parsed;
  } catch {
    return null;
  }
}

/** Returns false when the browser refuses to store data, so the UI can say so. */
function write(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function remove(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
}

export function loadDraft(): BlueprintState | null {
  return read(DRAFT_KEY, parseState);
}

export function clearDraft(): void {
  remove(DRAFT_KEY);
}

export function loadHistory(): BlueprintState[] {
  return (
    read(HISTORY_KEY, (value) =>
      Array.isArray(value)
        ? value
            .map(parseState)
            .filter((item): item is BlueprintState => item !== null)
            .slice(0, LIMITS.history)
        : null
    ) ?? []
  );
}

function describeContent(state: BlueprintState): string {
  return JSON.stringify([
    [state.projectName, state.idea, state.goal, state.users, state.lookAndFeel].map((text) => text.trim()),
    [state.features, state.outOfScope, state.constraints].map((items) => items.filter((item) => item.trim())),
    state.stack.map(({ name, role, libraryId = '', version = '' }) => [name, role, libraryId, version]),
    state.enabledSkillIds,
    state.customSkills,
  ]);
}

/** True while the project still equals the example it started from, so nothing would be lost. */
function isUntouched(state: BlueprintState): boolean {
  const content = describeContent(state);
  const former = BLUEPRINT_PRESETS.find(({ id }) => id === state.presetId)?.formerSkillIds;
  return (['id', 'en'] as const).some((lang) => {
    const example = createBlueprint(state.presetId, lang);
    return (
      describeContent(example) === content ||
      (former !== undefined && describeContent({ ...example, enabledSkillIds: former }) === content)
    );
  });
}

/**
 * Saves the draft and keeps it at the top of the recent projects once the user changed something.
 * A project that was emptied again also leaves the list, so erased text does not live on there.
 */
export function saveDraft(state: BlueprintState): boolean {
  const saved = write(DRAFT_KEY, state);
  const history = loadHistory();
  const others = history.filter((item) => item.id !== state.id);
  if (isUntouched(state)) {
    return (others.length === history.length || write(HISTORY_KEY, others)) && saved;
  }
  return write(HISTORY_KEY, [state, ...others].slice(0, LIMITS.history)) && saved;
}

export function deleteFromHistory(id: string): BlueprintState[] {
  const next = loadHistory().filter((item) => item.id !== id);
  write(HISTORY_KEY, next);
  return next;
}

/** Header values must be plain ASCII, and pasted keys often carry stray whitespace. */
export function cleanKey(value: string): string {
  return value.replace(/[^\x21-\x7e]/g, '').slice(0, LIMITS.key);
}

export function loadKeys(): BlueprintKeys {
  return (
    read(KEYS_KEY, (value) =>
      isRecord(value)
        ? {
            gemini: typeof value.gemini === 'string' ? cleanKey(value.gemini) : '',
            context7: typeof value.context7 === 'string' ? cleanKey(value.context7) : '',
          }
        : null
    ) ?? EMPTY_KEYS
  );
}

export function saveKeys(keys: BlueprintKeys): boolean {
  if (!keys.gemini && !keys.context7) {
    remove(KEYS_KEY);
    return true;
  }
  return write(KEYS_KEY, keys);
}

export function clearKeys(): BlueprintKeys {
  remove(KEYS_KEY);
  return EMPTY_KEYS;
}
