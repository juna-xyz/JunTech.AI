import assert from 'node:assert/strict';
import test from 'node:test';
import {
  isLookInstalled,
  isPackInstalled,
  LOOK_RECIPES,
  matchesQuery,
  STACK_PACKS,
  toggleLook,
  togglePack,
  toggleSkill,
} from '../src/services/blueprint/catalog.ts';
import { compile, toMarkdown } from '../src/services/blueprint/compiler.ts';
import { createFromExample, createFromIdea, guessPreset, IDEA_EXAMPLES } from '../src/services/blueprint/ideas.ts';
import { LIBRARY_IDS } from '../src/services/blueprint/libraryIds.ts';
import { BLUEPRINT_PRESETS, createBlueprint } from '../src/services/blueprint/presets.ts';
import { LIMITS } from '../src/services/blueprint/storage.ts';

const getPack = (id: string) => {
  const pack = STACK_PACKS.find((item) => item.id === id);
  assert.ok(pack, id);
  return pack;
};

test('catalog has six starters, six looks and six stack packs with unique ids', () => {
  for (const items of [BLUEPRINT_PRESETS, LOOK_RECIPES, STACK_PACKS]) {
    assert.equal(items.length, 6);
    assert.equal(new Set(items.map(({ id }) => id)).size, 6);
  }
});

test('every library ID has the Context7 format, and starters come with theirs', () => {
  for (const libraryId of Object.values(LIBRARY_IDS)) assert.match(libraryId, /^\/[\w.-]+\/[\w.-]+$/);
  for (const { id } of BLUEPRINT_PRESETS) {
    for (const entry of createBlueprint(id, 'id').stack) assert.ok(entry.libraryId, `${id}: ${entry.name}`);
  }
});

test('a look is added to what the user wrote and removed without touching it', () => {
  const draft = { ...createBlueprint('blank', 'id'), lookAndFeel: 'Warna hijau tua' };
  const recipe = LOOK_RECIPES[0];
  const added = { ...draft, ...toggleLook(draft, recipe) };
  assert.equal(isLookInstalled(added, recipe), true);
  assert.ok(added.lookAndFeel.startsWith('Warna hijau tua\n'));
  assert.equal({ ...added, ...toggleLook(added, recipe) }.lookAndFeel, 'Warna hijau tua');
});

test('a look installed in one language is recognised after switching the output language', () => {
  const draft = createBlueprint('blank', 'id');
  const added = { ...draft, ...toggleLook(draft, LOOK_RECIPES[1]), outputLang: 'en' as const };
  assert.equal(isLookInstalled(added, LOOK_RECIPES[1]), true);
  assert.deepEqual(toggleLook(added, LOOK_RECIPES[1]), { lookAndFeel: '' });
});

test('all looks fit together, and a full field refuses another one', () => {
  for (const lang of ['id', 'en'] as const) {
    let draft = createBlueprint('blank', lang);
    for (const recipe of LOOK_RECIPES) {
      const patch = toggleLook(draft, recipe);
      assert.ok(patch, `${recipe.id} fits`);
      draft = { ...draft, ...patch };
    }
  }
  const full = { ...createBlueprint('blank', 'id'), lookAndFeel: 'a'.repeat(LIMITS.longText) };
  assert.equal(toggleLook(full, LOOK_RECIPES[0]), null);
});

test('a stack pack reaches the blueprint and never duplicates a technology', () => {
  const draft = {
    ...createBlueprint('blank', 'id'),
    stack: [{ id: 'mine', name: 'react', role: 'Tampilan toko', version: '18' }],
  };
  const added = { ...draft, ...togglePack(draft, getPack('vite-react-vercel')) };
  assert.equal(added.stack.length, 3);
  assert.deepEqual(added.stack[0], { id: 'mine', name: 'react', role: 'Tampilan toko', version: '18', libraryId: '/reactjs/react.dev' });
  assert.ok(toMarkdown(compile(added)).includes('/vitejs/vite'));
});

test('removing a pack keeps technologies another installed pack needs', () => {
  let draft = createBlueprint('blank', 'id');
  draft = { ...draft, ...togglePack(draft, getPack('next-app-router')) };
  draft = { ...draft, ...togglePack(draft, getPack('vite-react-vercel')) };
  draft = { ...draft, ...togglePack(draft, getPack('vite-react-vercel')) };
  assert.deepEqual(draft.stack.map(({ name }) => name), ['Next.js', 'React']);
  assert.equal(isPackInstalled(draft, getPack('next-app-router')), true);
});

test('a pack that does not fit the stack limit is refused as a whole', () => {
  const stack = Array.from({ length: LIMITS.stack - 1 }, (_, index) => ({ id: `${index}`, name: `Alat ${index}`, role: '' }));
  assert.equal(togglePack({ ...createBlueprint('blank', 'id'), stack }, getPack('node-typescript')), null);
});

test('skills toggle on and off', () => {
  const on = toggleSkill({ enabledSkillIds: ['ponytail'] }, 'impeccable');
  assert.deepEqual(on.enabledSkillIds, ['ponytail', 'impeccable']);
  assert.deepEqual(toggleSkill({ enabledSkillIds: on.enabledSkillIds ?? [] }, 'ponytail').enabledSkillIds, ['impeccable']);
});

test('search needs every word, in any order and any case', () => {
  assert.equal(matchesQuery('SUPABASE database', ['Supabase MCP', 'Database dan login']), true);
  assert.equal(matchesQuery('supabase python', ['Supabase MCP', 'Database dan login']), false);
  assert.equal(matchesQuery('   ', ['Apa saja']), true);
});

test('typed ideas pick a fitting starter, and examples are complete in both languages', () => {
  for (const example of IDEA_EXAMPLES) {
    for (const lang of ['id', 'en'] as const) {
      const project = createFromExample(example, lang);
      assert.ok(project.idea && project.users && project.features.length >= 3, `${example.id} ${lang}`);
    }
  }
  const project = createFromIdea('  dashboard penjualan toko kelontong ', 'id');
  assert.equal(project.idea, 'dashboard penjualan toko kelontong');
  assert.equal(guessPreset('dashboard penjualan toko kelontong'), 'store-dashboard');
});

test('Indonesian words that look like tech terms do not pick the wrong starter', () => {
  assert.equal(guessPreset('Aplikasi jadwal kereta api untuk pemudik'), 'web-app');
  assert.equal(guessPreset('Aplikasi agen pulsa untuk mencatat transaksi'), 'web-app');
  assert.equal(guessPreset('API cuaca untuk nelayan'), 'api');
  assert.equal(guessPreset('buat rest api data sekolah'), 'api');
});
