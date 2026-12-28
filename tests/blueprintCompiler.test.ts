import test from 'node:test';
import assert from 'node:assert/strict';
import type { BlueprintState } from '../src/types/index.ts';
import {
  buildPrompt,
  compile,
  estimateTokens,
  getFileName,
  toMarkdown,
  type Block,
} from '../src/services/blueprint/compiler.ts';
import {
  BLUEPRINT_PRESETS,
  createBlueprint,
  mergeSuggestion,
} from '../src/services/blueprint/presets.ts';
import { BUILTIN_SKILLS } from '../src/services/blueprint/skills.ts';

const fullState: BlueprintState = {
  ...createBlueprint('web-app', 'id'),
  projectName: 'Kas Warung Bu Sari',
  idea: 'Warung mencatat utang pelanggan di buku dan sering hilang.',
  goal: 'Pemilik warung tahu siapa yang belum bayar.',
  users: 'Pemilik warung kecil',
  stack: [
    { id: 'a', name: 'Next.js', role: 'Kerangka', libraryId: '/vercel/next.js', version: '16' },
    { id: 'b', name: 'Dexie', role: 'Penyimpanan' },
  ],
  customSkills: [
    { id: 'custom-1', name: 'Bahasa sederhana', category: 'qa', isCustom: true, summary: '', rules: ['Hindari istilah teknis.'] },
  ],
};
fullState.enabledSkillIds = [...fullState.enabledSkillIds, 'custom-1'];

const markdown = (state: BlueprintState) => toMarkdown(compile(state));
const headings = (blocks: Block[]) =>
  blocks.flatMap((block) => (block.kind === 'heading' && block.level === 2 ? [block.text] : []));

test('compiles a full state into every section in the planned order', () => {
  assert.deepEqual(headings(compile(fullState)), [
    'Tujuan dan masalah',
    'Pengguna',
    'Lingkup',
    'Tampilan yang diinginkan',
    'Stack',
    'Context7',
    'Aturan kerja',
    'Urutan pengerjaan',
    'Checklist verifikasi',
    'Catatan agent',
    'Sebelum mulai',
  ]);
  const text = markdown(fullState);
  assert.match(text, /^# Kas Warung Bu Sari\n/);
  assert.match(text, /\| Next\.js \| Kerangka \| \/vercel\/next\.js \| 16 \|/);
  assert.match(text, /\| Dexie \| Penyimpanan \| Cari dengan `resolve-library-id` \| Stabil terbaru \|/);
  assert.match(text, /Jika skill `ponytail` terpasang di lingkunganmu, muat\./);
  assert.match(text, /`kas-warung-bu-sari-blueprint\.md`/);
});

test('an empty state stays valid, drops empty sections, and invents nothing', () => {
  const text = markdown({ ...createBlueprint('blank', 'id'), enabledSkillIds: [] });
  assert.match(text, /^# Proyek tanpa nama\n/);
  assert.match(text, /Pilih stack stabil terbaru sendiri dan verifikasi setiap library lewat Context7/);
  assert.doesNotMatch(text, /## (Tujuan dan masalah|Pengguna|Lingkup|Tampilan yang diinginkan|Aturan kerja)/);
  assert.doesNotMatch(text, /undefined|null/);
});

test('blank list lines are ignored', () => {
  const text = markdown({ ...fullState, features: ['', '  ', 'Catat utang'], outOfScope: [''], constraints: [] });
  assert.match(text, /### Wajib di versi pertama\n\n- Catat utang\n/);
  assert.doesNotMatch(text, /Belum sekarang|Batasan/);
});

test('custom skills list their rules without claiming they can be installed', () => {
  const text = markdown(fullState);
  assert.match(text, /### Bahasa sederhana\n\n- Hindari istilah teknis\./);
  assert.doesNotMatch(text, /custom-1/);
  assert.doesNotMatch(markdown({ ...fullState, enabledSkillIds: ['ponytail'] }), /Bahasa sederhana/);
});

test('output language changes the narrative but keeps rules and the Context7 directive in English', () => {
  const id = markdown(fullState);
  const en = markdown({ ...fullState, outputLang: 'en' });
  assert.match(en, /## Goal and problem/);
  assert.doesNotMatch(en, /Tujuan dan masalah|Urutan pengerjaan/);
  for (const text of [id, en]) {
    assert.match(text, /call `resolve-library-id`, then `query-docs`/);
    assert.match(text, /Make at most 3 calls per question/);
    assert.match(text, /Make the smallest change that fully solves the task\./);
  }
});

test('Context7 can be turned off everywhere', () => {
  const state = { ...fullState, includeContext7: false };
  assert.doesNotMatch(markdown(state), /Context7|resolve-library-id/);
  assert.doesNotMatch(buildPrompt(state), /Context7/);
  assert.doesNotMatch(markdown({ ...state, stack: [] }), /Context7/);
});

test('askFirst controls the clarifying questions in the file and the prompt', () => {
  assert.match(markdown(fullState), /ajukan maksimal 3 pertanyaan klarifikasi/);
  assert.match(buildPrompt(fullState), /ajukan maksimal 3 pertanyaan/);
  const direct = { ...fullState, askFirst: false };
  assert.doesNotMatch(markdown(direct), /pertanyaan klarifikasi/);
  assert.match(buildPrompt(direct), /Jangan bertanya/);
});

test('the API preset has no design skills and no visual checks', () => {
  const state = createBlueprint('api', 'id');
  const design = BUILTIN_SKILLS.filter((skill) => skill.category === 'design');
  assert.ok(design.every((skill) => !state.enabledSkillIds.includes(skill.id)));
  const text = markdown(state);
  for (const skill of design) assert.doesNotMatch(text, new RegExp(skill.name));
  assert.doesNotMatch(text, /1440px|konsol browser/);
});

test('user text cannot open headings, code fences, or extra table cells', () => {
  const text = markdown({
    ...fullState,
    projectName: 'Satu\n# Dua',
    idea: 'Awal\n## Palsu\n```\nkode',
    features: ['```js', 'baris\nbaru'],
    stack: [{ id: 'x', name: 'a|b', role: 'c\nd' }],
  });
  assert.match(text, /^# Satu # Dua\n/);
  assert.match(text, /^\\## Palsu$/m);
  assert.doesNotMatch(text, /^(- )?```/m);
  assert.match(text, /^- baris baru$/m);
  assert.match(text, /\| a\\\|b \| c d \|/);
});

test('the prompt has 12 to 20 lines in every combination', () => {
  for (const outputLang of ['id', 'en'] as const) {
    for (const askFirst of [true, false]) {
      for (const base of [fullState, { ...createBlueprint('blank', 'id'), enabledSkillIds: [] }]) {
        const lines = buildPrompt({ ...base, outputLang, askFirst }).split('\n').length;
        assert.ok(lines >= 12 && lines <= 20, `${lines} lines`);
      }
    }
  }
});

test('every preset with its default skills stays under 4000 tokens', () => {
  for (const { id } of BLUEPRINT_PRESETS) {
    for (const lang of ['id', 'en'] as const) {
      const tokens = estimateTokens(markdown(createBlueprint(id, lang)));
      assert.ok(tokens < 4000, `${id}/${lang}: ${tokens}`);
    }
  }
  assert.equal(estimateTokens('12345'), 2);
});

test('skills have unique ids and 4 to 7 rules', () => {
  assert.equal(new Set(BUILTIN_SKILLS.map((skill) => skill.id)).size, 9);
  for (const skill of BUILTIN_SKILLS) assert.ok(skill.rules.length >= 4 && skill.rules.length <= 7, skill.id);
  for (const preset of BLUEPRINT_PRESETS) {
    assert.ok(preset.skillIds.every((id) => BUILTIN_SKILLS.some((skill) => skill.id === id)));
  }
});

test('file names are safe for accents, symbols, long names, and non-Latin names', () => {
  assert.equal(getFileName('Kopi Édisi #2!'), 'kopi-edisi-2-blueprint.md');
  assert.equal(getFileName('../../etc/passwd'), 'etc-passwd-blueprint.md');
  assert.equal(getFileName('プロジェクト'), 'project-blueprint.md');
  assert.equal(getFileName(''), 'project-blueprint.md');
  assert.ok(getFileName('a'.repeat(200)).length <= 73);
});

test('an AI suggestion fills empty and example fields but never user text', () => {
  const suggestion = {
    projectName: 'Nama AI',
    goal: 'Tujuan AI',
    features: ['Fitur AI'],
    constraints: ['Batasan AI'],
    stack: [{ name: 'Hono', role: 'Server' }],
  };
  const patch = mergeSuggestion(
    { ...createBlueprint('api', 'id'), projectName: 'Punyaku', constraints: ['Tulisanku'] },
    suggestion
  );
  assert.equal(patch.projectName, undefined);
  assert.equal(patch.constraints, undefined);
  assert.equal(patch.goal, 'Tujuan AI');
  assert.deepEqual(patch.features, ['Fitur AI']);
  assert.deepEqual(patch.stack?.map(({ name, role }) => ({ name, role })), suggestion.stack);
  assert.equal(mergeSuggestion(fullState, suggestion).stack, undefined);
});

test('an HTML comment or tag in user text cannot hide the sections after it', () => {
  const markdown = toMarkdown(compile({ ...fullState, idea: '<!-- catatan\n  <pre>isi' }));
  assert.ok(markdown.includes('\\<!-- catatan\n  \\<pre>isi'));
  assert.doesNotMatch(markdown, /^\s*<(!--|pre)/m);
});

test('user text cannot open a heading, rule, table, or code fence', () => {
  const tricks = ['==', '-', '***', '___', '* * *', '#', '# Palsu', '> # Palsu', '- # Palsu', '1. ```', '~~~', ':-|-:', '---|---'];
  const normal = markdown({ ...fullState, idea: 'Awal' }).split('\n').filter((line) => /^#{1,3} /.test(line));
  for (const trick of tricks) {
    const text = markdown({ ...fullState, idea: `Awal\n${trick}\nakhir` });
    assert.ok(text.includes(`\n${trick.replace(/^((?:> |- |1\. )?)/, '$1\\')}\n`), trick);
    assert.deepEqual(text.split('\n').filter((line) => /^#{1,3} /.test(line)), normal, trick);
  }
  const plain = 'Awal\n- satu\n- dua\n1. tiga\n* empat | lima';
  assert.ok(markdown({ ...fullState, idea: plain }).includes(plain));
});

test('a backslash before a pipe cannot add a table column', () => {
  const stack = [{ id: 'a', name: 'C:\\temp\\|x', role: 'Berkas' }];
  const row = toMarkdown(compile({ ...fullState, stack })).split('\n').find((line) => line.includes('temp'));
  assert.ok(row?.startsWith('| C:\\\\temp\\\\\\|x | Berkas |'), row);
});

test('a suggestion never replaces a stack role the user typed', () => {
  const state = createBlueprint('web-app', 'id');
  const suggestion = { stack: [{ name: 'Vue', role: 'UI' }] };
  assert.equal(mergeSuggestion(state, suggestion).stack?.[0].name, 'Vue');
  const [first, ...rest] = state.stack;
  const edited = { ...state, stack: [{ ...first, role: 'Khusus panel admin' }, ...rest] };
  assert.equal(mergeSuggestion(edited, suggestion).stack, undefined);
});
