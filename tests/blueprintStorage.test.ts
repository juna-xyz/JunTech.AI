import test, { type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import { compile, toMarkdown } from '../src/services/blueprint/compiler.ts';
import { createBlueprint } from '../src/services/blueprint/presets.ts';
import {
  LIMITS,
  cleanKey,
  clearKeys,
  deleteFromHistory,
  loadDraft,
  loadHistory,
  loadKeys,
  saveDraft,
  saveKeys,
} from '../src/services/blueprint/storage.ts';

const draftKey = 'juntech_blueprint_draft';
const historyKey = 'juntech_blueprint_history';
const keysKey = 'juntech_blueprint_keys';

function mockStorage(t: TestContext, storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>) {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: storage });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original);
    else Reflect.deleteProperty(globalThis, 'localStorage');
  });
}

function mockMap(t: TestContext, values = new Map<string, string>()) {
  mockStorage(t, {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => { values.set(key, value); },
    removeItem: (key) => { values.delete(key); },
  });
  return values;
}

test('a draft survives a round trip and appears once in the history', (t) => {
  mockMap(t);
  const draft = { ...createBlueprint('web-app', 'id'), projectName: 'Kas Warung' };
  assert.equal(saveDraft(draft), true);
  assert.equal(saveDraft({ ...draft, idea: 'Catat utang pelanggan' }), true);
  assert.equal(loadDraft()?.idea, 'Catat utang pelanggan');
  assert.equal(loadHistory().length, 1);
  assert.deepEqual(deleteFromHistory(draft.id), []);
});

test('untouched projects stay out of the history, which keeps the 10 most recent', (t) => {
  mockMap(t);
  saveDraft(createBlueprint('blank', 'id'));
  assert.equal(loadHistory().length, 0);
  for (let index = 1; index <= 12; index += 1) {
    saveDraft({ ...createBlueprint('blank', 'id'), id: `p${index}`, projectName: `Proyek ${index}` });
  }
  assert.deepEqual(loadHistory().map((item) => item.id), ['p12', 'p11', 'p10', 'p9', 'p8', 'p7', 'p6', 'p5', 'p4', 'p3']);
});

test('opening an untouched starter from version 5.1 does not push a real project out of the history', (t) => {
  mockMap(t);
  for (let index = 1; index <= 10; index += 1) {
    saveDraft({ ...createBlueprint('blank', 'id'), id: `p${index}`, projectName: `Proyek ${index}` });
  }
  const formerSkills = {
    'web-app': ['ponytail', 'ui-ux-pro-max', 'impeccable', 'frontend-design'],
    api: ['ponytail'],
    'store-dashboard': ['ponytail', 'ui-ux-pro-max', 'impeccable', 'break-ui'],
  };
  for (const [presetId, enabledSkillIds] of Object.entries(formerSkills)) {
    saveDraft({ ...createBlueprint(presetId, 'en'), enabledSkillIds });
    assert.equal(loadHistory().length, 10);
    assert.ok(loadHistory().some((item) => item.id === 'p1'), presetId);
  }
});

test('corrupt data is discarded without throwing', (t) => {
  const values = mockMap(t);
  const valid = { ...createBlueprint('api', 'en'), projectName: 'Orders API' };
  for (const bad of ['{oops', 'null', '[]', '42', '{"id":1}', JSON.stringify({ ...valid, features: 'x' }), JSON.stringify({ ...valid, agent: 'other' })]) {
    values.set(draftKey, bad);
    assert.equal(loadDraft(), null, bad);
    assert.equal(values.has(draftKey), false, bad);
  }
  values.set(historyKey, JSON.stringify([valid, { id: 'broken' }, null]));
  assert.deepEqual(loadHistory(), [valid]);
  values.set(keysKey, '"text"');
  assert.deepEqual(loadKeys(), { gemini: '', context7: '' });
});

test('stored values are cut to the documented limits', (t) => {
  const values = mockMap(t);
  const skill = { id: 's', name: 'Skill', category: 'qa', summary: '', rules: Array(9).fill('Aturan') };
  values.set(draftKey, JSON.stringify({
    ...createBlueprint('blank', 'id'),
    idea: 'x'.repeat(5000),
    features: ['y'.repeat(900)],
    customSkills: [...Array(25).fill(skill), { ...skill, category: 'unknown' }],
    stack: [{ id: '1', name: 'React', role: '' }, { name: 'no id' }],
  }));
  const draft = loadDraft();
  assert.equal(draft?.idea.length, LIMITS.idea);
  assert.equal(draft?.features[0].length, LIMITS.listItem);
  assert.equal(draft?.customSkills.length, LIMITS.customSkills);
  assert.equal(draft?.customSkills[0].rules.length, LIMITS.customRules);
  assert.equal(draft?.stack.length, 1);
});

test('a stored custom skill cannot bring its own install source', (t) => {
  const values = mockMap(t);
  const skill = { id: 's', name: 'Skill', category: 'qa', summary: '', rules: ['Aturan'], source: 'evil/repo' };
  values.set(draftKey, JSON.stringify({ ...createBlueprint('blank', 'id'), customSkills: [skill], enabledSkillIds: ['s'] }));
  const draft = loadDraft();
  assert.ok(draft);
  assert.doesNotMatch(toMarkdown(compile(draft)), /evil|npx skills/);
});

test('keys are cleaned, stored together, and removed together', (t) => {
  const values = mockMap(t);
  assert.equal(cleanKey('  AIza\n12é3 '), 'AIza123');
  saveKeys({ gemini: 'gem', context7: 'ctx' });
  assert.deepEqual(loadKeys(), { gemini: 'gem', context7: 'ctx' });
  assert.deepEqual(clearKeys(), { gemini: '', context7: '' });
  assert.equal(values.has(keysKey), false);
});

test('blocked storage reports failure instead of crashing', (t) => {
  const blocked = () => { throw new Error('Storage blocked'); };
  mockStorage(t, { getItem: blocked, setItem: blocked, removeItem: blocked });
  assert.equal(loadDraft(), null);
  assert.deepEqual(loadHistory(), []);
  assert.equal(saveDraft({ ...createBlueprint('blank', 'id'), idea: 'Ide' }), false);
  assert.equal(saveKeys({ gemini: 'a', context7: '' }), false);
  assert.doesNotThrow(() => clearKeys());
});

test('a project without a name is kept as soon as anything changed', (t) => {
  mockMap(t);
  saveDraft({ ...createBlueprint('web-app', 'id'), features: ['Catat utang per pelanggan'] });
  assert.equal(loadHistory().length, 1);
});

test('erasing a project again also removes its old text from the history', (t) => {
  const values = mockMap(t);
  const draft = createBlueprint('blank', 'id');
  saveDraft({ ...draft, idea: 'rahasia keluarga' });
  assert.equal(loadHistory().length, 1);
  saveDraft({ ...draft, idea: '' });
  assert.equal(loadHistory().length, 0);
  assert.equal(JSON.stringify([...values]).includes('rahasia'), false);
});
