import type { BlueprintStackEntry, BlueprintState, LocalizedText } from '../../types/index.ts';
import { LIBRARY_IDS } from './libraryIds.ts';
import { createId } from './presets.ts';
import { LIMITS } from './storage.ts';

export type CatalogTab = 'starters' | 'looks' | 'stacks' | 'skills';

export type LookId =
  | 'editorial-paper'
  | 'interactive-mesh'
  | 'bento-workspace'
  | 'slanted-ticker'
  | 'swiss-split'
  | 'terminal-console';

export interface LookRecipe {
  id: LookId;
  name: string;
  description: LocalizedText;
  /** The line written into the blueprint's look and feel. */
  text: LocalizedText;
}

export interface StackPack {
  id: string;
  name: string;
  description: LocalizedText;
  entries: Array<{ name: keyof typeof LIBRARY_IDS; role: LocalizedText }>;
}

export const LOOK_RECIPES: LookRecipe[] = [
  {
    id: 'editorial-paper',
    name: 'Editorial Paper',
    description: { id: 'Seperti halaman majalah: judul besar, garis tipis, banyak ruang.', en: 'Like a magazine page: big headlines, thin rules, plenty of space.' },
    text: {
      id: 'Gaya editorial: latar kertas hangat, judul besar, kolom teks sempit, dan garis tipis sebagai pemisah.',
      en: 'Editorial style: warm paper background, large headlines, narrow text columns, and thin rules as dividers.',
    },
  },
  {
    id: 'interactive-mesh',
    name: 'Interactive Mesh Hero',
    description: { id: 'Jaring garis halus yang melengkung mengikuti kursor.', en: 'A fine line mesh that bends as the cursor moves.' },
    text: {
      id: 'Bagian pembuka memakai jaring garis di canvas yang muncul di sekitar kursor. Matikan di layar sentuh dan saat pengguna memilih gerakan minimal.',
      en: 'The opening section uses a canvas line mesh that appears around the cursor. Turn it off on touch screens and for reduced motion.',
    },
  },
  {
    id: 'bento-workspace',
    name: 'Bento Workspace',
    description: { id: 'Kotak beda ukuran, yang terpenting paling besar.', en: 'Tiles of different sizes, with the most important one largest.' },
    text: {
      id: 'Susunan bento: ukuran kotak mengikuti pentingnya isi, dan setiap kotak menampilkan satu hal.',
      en: 'Bento layout: tile size follows importance, and every tile shows one thing.',
    },
  },
  {
    id: 'slanted-ticker',
    name: 'Slanted Ticker Strip',
    description: { id: 'Pita miring yang berjalan untuk kabar atau promo.', en: 'A slanted moving strip for news or offers.' },
    text: {
      id: 'Pita informasi sedikit miring yang berjalan pelan, berhenti saat disentuh kursor, dan punya tombol jeda.',
      en: 'A slightly slanted information strip that moves slowly, stops under the cursor, and has a pause button.',
    },
  },
  {
    id: 'swiss-split',
    name: 'Swiss Split Studio',
    description: { id: 'Layar dibagi dua, dengan huruf besar dan grid yang tegas.', en: 'A screen split in two, with large type and a strict grid.' },
    text: {
      id: 'Gaya Swiss: layar terbagi dua, satu sisi warna penuh dengan huruf besar, sisi lain isi yang rata pada grid.',
      en: 'Swiss style: a split screen with solid colour and large type on one side, and grid-aligned content on the other.',
    },
  },
  {
    id: 'terminal-console',
    name: 'Terminal Console',
    description: { id: 'Nuansa terminal gelap untuk alat teknis.', en: 'A dark terminal feel for technical tools.' },
    text: {
      id: 'Nuansa konsol: panel gelap, huruf monospace hanya untuk perintah dan log, dan satu warna aksen.',
      en: 'Console feel: dark panels, monospace type only for commands and logs, and a single accent colour.',
    },
  },
];

export const STACK_PACKS: StackPack[] = [
  {
    id: 'next-app-router',
    name: 'Next.js App Router',
    description: { id: 'Untuk aplikasi web lengkap dengan halaman dan server dalam satu proyek.', en: 'For full web apps with pages and a server in one project.' },
    entries: [
      { name: 'Next.js', role: { id: 'Kerangka aplikasi web dengan App Router', en: 'Web framework using the App Router' } },
      { name: 'React', role: { id: 'Komponen tampilan', en: 'Interface components' } },
    ],
  },
  {
    id: 'vite-react-vercel',
    name: 'Vite + React + Vercel',
    description: { id: 'Untuk aplikasi satu halaman yang ringan dan cepat dipasang online.', en: 'For light single-page apps that are quick to put online.' },
    entries: [
      { name: 'Vite', role: { id: 'Menjalankan dan membangun proyek', en: 'Dev server and build tool' } },
      { name: 'React', role: { id: 'Komponen tampilan', en: 'Interface components' } },
      { name: 'Vercel', role: { id: 'Hosting dan fungsi server', en: 'Hosting and server functions' } },
    ],
  },
  {
    id: 'tailwind',
    name: 'Tailwind CSS',
    description: { id: 'Untuk menata tampilan langsung di komponen dengan token yang konsisten.', en: 'For styling right in the components with consistent tokens.' },
    entries: [{ name: 'Tailwind CSS', role: { id: 'Tampilan', en: 'Styling' } }],
  },
  {
    id: 'fastapi',
    name: 'FastAPI Python',
    description: { id: 'Untuk API Python dengan validasi data dan dokumentasi otomatis.', en: 'For Python APIs with data validation and automatic docs.' },
    entries: [
      { name: 'FastAPI', role: { id: 'Kerangka API', en: 'API framework' } },
      { name: 'Pydantic', role: { id: 'Validasi data', en: 'Data validation' } },
    ],
  },
  {
    id: 'node-typescript',
    name: 'Node.js + TypeScript',
    description: { id: 'Untuk backend, bot, atau alat terminal berbasis JavaScript.', en: 'For JavaScript backends, bots, or terminal tools.' },
    entries: [
      { name: 'Node.js', role: { id: 'Menjalankan server', en: 'Server runtime' } },
      { name: 'TypeScript', role: { id: 'Bahasa pemrograman', en: 'Programming language' } },
      { name: 'Zod', role: { id: 'Validasi input', en: 'Input validation' } },
    ],
  },
  {
    id: 'supabase-mcp',
    name: 'Supabase MCP',
    description: { id: 'Database dan login siap pakai, bisa dikelola agent lewat MCP.', en: 'A ready database and sign-in that an agent can manage through MCP.' },
    entries: [
      { name: 'Supabase', role: { id: 'Database dan login', en: 'Database and sign-in' } },
      { name: 'Supabase MCP', role: { id: 'Menghubungkan agent ke database', en: 'Connects the agent to the database' } },
    ],
  },
  {
    id: 'claude-api',
    name: 'Claude API',
    description: { id: 'Untuk fitur AI di server Node.js, seperti chatbot atau ringkasan teks.', en: 'For AI features on a Node.js server, such as a chatbot or text summaries.' },
    entries: [
      { name: 'Anthropic TypeScript SDK', role: { id: 'Memanggil model Claude dari server', en: 'Calls Claude models from the server' } },
      { name: 'Claude Cookbooks', role: { id: 'Contoh kode resmi, hanya untuk dibaca', en: 'Official code examples, for reading only' } },
    ],
  },
  {
    id: 'crewai',
    name: 'CrewAI',
    description: { id: 'Untuk aplikasi Python yang menjalankan beberapa agent AI. Untuk satu agent, biasanya belum perlu.', en: 'For Python apps that run several AI agents. A single agent rarely needs it.' },
    entries: [
      { name: 'CrewAI', role: { id: 'Mengatur beberapa agent AI', en: 'Coordinates several AI agents' } },
      { name: 'Pydantic', role: { id: 'Validasi data', en: 'Data validation' } },
    ],
  },
];

/** Null means the plan has no room for the item. */
export type CatalogPatch = Partial<BlueprintState> | null;

const getLookLines = (state: Pick<BlueprintState, 'lookAndFeel'>) => state.lookAndFeel.split('\n');

export function isLookInstalled(state: Pick<BlueprintState, 'lookAndFeel'>, recipe: LookRecipe): boolean {
  return getLookLines(state).some((line) => Object.values(recipe.text).includes(line.trim()));
}

export function toggleLook(state: BlueprintState, recipe: LookRecipe): CatalogPatch {
  const lines = getLookLines(state).filter((line) => line.trim());
  const lookAndFeel = isLookInstalled(state, recipe)
    ? lines.filter((line) => !Object.values(recipe.text).includes(line.trim())).join('\n')
    : [...lines, recipe.text[state.outputLang]].join('\n');
  return lookAndFeel.length > LIMITS.longText ? null : { lookAndFeel };
}

type PackEntry = StackPack['entries'][number];

/** The name counts too: the user may have picked another Context7 ID for the same technology. */
const isSameTechnology = (entry: BlueprintStackEntry, item: PackEntry) =>
  entry.libraryId === LIBRARY_IDS[item.name] || entry.name.trim().toLowerCase() === item.name.toLowerCase();

export function isPackInstalled({ stack }: Pick<BlueprintState, 'stack'>, pack: StackPack): boolean {
  return pack.entries.every((item) => stack.some((entry) => entry.libraryId && isSameTechnology(entry, item)));
}

export function togglePack(state: BlueprintState, pack: StackPack): CatalogPatch {
  if (isPackInstalled(state, pack)) {
    // A technology shared with another installed pack stays, such as React.
    const stillNeeded = STACK_PACKS.filter((other) => other.id !== pack.id && isPackInstalled(state, other)).flatMap(
      (other) => other.entries
    );
    const isRemovable = (entry: BlueprintStackEntry) =>
      pack.entries.some((item) => isSameTechnology(entry, item)) &&
      !stillNeeded.some((item) => isSameTechnology(entry, item));
    return { stack: state.stack.filter((entry) => !isRemovable(entry)) };
  }

  const stack = [...state.stack];
  for (const item of pack.entries) {
    const index = stack.findIndex((entry) => isSameTechnology(entry, item));
    // An entry the user already has keeps its role and version. It only gains the library ID.
    const libraryId = LIBRARY_IDS[item.name];
    if (index >= 0) stack[index] = { ...stack[index], libraryId: stack[index].libraryId ?? libraryId };
    else stack.push({ id: createId(), name: item.name, role: item.role[state.outputLang], libraryId });
  }
  return stack.length > LIMITS.stack ? null : { stack };
}

/** Adds a technology once. A verified result gives its library ID to the same technology typed by hand. */
export function addToStack(stack: BlueprintStackEntry[], entry: BlueprintStackEntry): BlueprintStackEntry[] {
  if (entry.libraryId && stack.some((item) => item.libraryId === entry.libraryId)) return stack;
  const index = stack.findIndex(
    (item) =>
      !(item.libraryId && entry.libraryId) && item.name.trim().toLowerCase() === entry.name.trim().toLowerCase()
  );
  if (index < 0) return [...stack, entry];
  if (stack[index].libraryId || !entry.libraryId) return stack;
  return stack.map((item, position) => (position === index ? { ...item, libraryId: entry.libraryId } : item));
}

export function toggleSkill(state: Pick<BlueprintState, 'enabledSkillIds'>, skillId: string): Partial<BlueprintState> {
  return {
    enabledSkillIds: state.enabledSkillIds.includes(skillId)
      ? state.enabledSkillIds.filter((id) => id !== skillId)
      : [...state.enabledSkillIds, skillId],
  };
}

/** Every word of the query has to appear somewhere in the item's texts. */
export function matchesQuery(query: string, texts: string[]): boolean {
  const haystack = texts.join(' ').toLowerCase();
  return query.toLowerCase().split(/\s+/).filter(Boolean).every((word) => haystack.includes(word));
}
