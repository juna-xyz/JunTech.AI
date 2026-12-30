import type { BlueprintAgent, BlueprintLang, BlueprintState } from '../../types/index.ts';
import { BLUEPRINT_PRESETS } from './presets.ts';
import { LIBRARY_IDS } from './libraryIds.ts';
import { getActiveSkills, getInstallCommands } from './skills.ts';

export type Block =
  | { kind: 'heading'; level: 1 | 2 | 3; text: string }
  | { kind: 'paragraph'; text: string }
  | { kind: 'list'; style: 'bullet' | 'number' | 'check'; items: string[] }
  | { kind: 'table'; head: string[]; rows: string[][] };

export const TOKEN_WARNING_LIMIT = 8000;

/** File names each agent's own documentation listed on 2026-12-25. Suggestions only. */
export const AGENT_ADAPTERS: Record<BlueprintAgent, { name: string; instructionFile: string }> = {
  'claude-code': { name: 'Claude Code', instructionFile: 'CLAUDE.md' },
  antigravity: { name: 'Antigravity', instructionFile: 'AGENTS.md' },
  cursor: { name: 'Cursor', instructionFile: '.cursor/rules/*.mdc' },
  codex: { name: 'Codex', instructionFile: 'AGENTS.md' },
};

// Kept in English in both output languages, like the skill rules.
const CONTEXT7_DIRECTIVE = [
  'Before writing code that uses a library, call `resolve-library-id`, then `query-docs`.',
  'Pass `libraryId` and `query` to `query-docs`, plus `version` when the stack table lists one.',
  'If the stack table already has a library ID, use it and skip `resolve-library-id`.',
  'Make at most 3 calls per question. If the docs still do not answer it, say so instead of guessing.',
];

const COPY = {
  id: {
    untitled: 'Proyek tanpa nama',
    item: 'Hal',
    value: 'Isi',
    language: 'Bahasa',
    languageName: 'Indonesia',
    activeSkills: 'Skill aktif',
    none: 'Tidak ada',
    problem: 'Tujuan dan masalah',
    goal: 'Tujuan',
    users: 'Pengguna',
    scope: 'Lingkup',
    must: 'Wajib di versi pertama',
    later: 'Belum sekarang',
    constraints: 'Batasan',
    look: 'Tampilan yang diinginkan',
    stackHead: ['Nama', 'Peran', 'Context7 library ID', 'Versi'],
    stackLookup: 'Cari dengan `resolve-library-id`',
    stackLatest: 'Stabil terbaru',
    stackEmpty:
      'Pilih stack stabil terbaru sendiri dan verifikasi setiap library lewat Context7 sebelum dipakai.',
    stackEmptyNoContext7:
      'Pilih stack stabil terbaru sendiri dan cek setiap library di dokumentasi resminya sebelum dipakai.',
    crewTelemetry: 'CrewAI mengirim telemetri secara bawaan. Matikan dengan `OTEL_SDK_DISABLED=true`.',
    rules: 'Aturan kerja',
    skillLoad: (id: string) =>
      `Jika skill \`${id}\` terpasang di lingkunganmu, muat. Jika tidak, ikuti aturan berikut.`,
    order: 'Urutan pengerjaan',
    setup: 'Siapkan proyek dan pastikan bisa dijalankan sebelum menambah fitur.',
    build: (feature: string) => `Bangun: ${feature}`,
    noFeatures: 'Turunkan daftar fitur kecil dari tujuan di atas, lalu bangun satu per satu.',
    finish: 'Jalankan checklist verifikasi, perbaiki yang gagal, lalu laporkan hasilnya.',
    checklist: 'Checklist verifikasi',
    checks: ['Typecheck lulus', 'Test lulus', 'Build produksi lulus'],
    uiChecks: ['Tampilan rapi di 1440px dan 390px tanpa scroll horizontal', 'Tidak ada error di konsol browser'],
    security: 'Keamanan dicek: input divalidasi, tidak ada kunci rahasia di kode atau di browser',
    agentNotes: 'Catatan agent',
    agentNote: (agent: string, file: string, target: string) => [
      `Simpan file ini di folder utama proyek dengan nama \`${file}\`.`,
      `Saran untuk ${agent}: rujuk file ini dari \`${target}\` agar terbaca di setiap sesi. Cek dokumentasi ${agent} bila nama atau lokasinya sudah berubah.`,
    ],
    install:
      'Opsional: aturan kerja di atas sudah cukup untuk mulai. Perintah berikut memasang versi lengkap skill dari pihak ketiga. Jangan jalankan sendiri. Pengguna yang menjalankannya setelah membaca isi repo-nya.',
    before: 'Sebelum mulai',
    askFirst: 'Sebelum membangun, ajukan maksimal 3 pertanyaan klarifikasi tentang hal yang ambigu.',
  },
  en: {
    untitled: 'Untitled project',
    item: 'Item',
    value: 'Value',
    language: 'Language',
    languageName: 'English',
    activeSkills: 'Active skills',
    none: 'None',
    problem: 'Goal and problem',
    goal: 'Goal',
    users: 'Users',
    scope: 'Scope',
    must: 'Required in the first version',
    later: 'Not now',
    constraints: 'Constraints',
    look: 'Desired look and feel',
    stackHead: ['Name', 'Role', 'Context7 library ID', 'Version'],
    stackLookup: 'Look up with `resolve-library-id`',
    stackLatest: 'Latest stable',
    stackEmpty:
      'Choose the latest stable stack yourself and verify every library through Context7 before using it.',
    stackEmptyNoContext7:
      'Choose the latest stable stack yourself and check every library in its official documentation before using it.',
    crewTelemetry: 'CrewAI sends telemetry by default. Turn it off with `OTEL_SDK_DISABLED=true`.',
    rules: 'Working rules',
    skillLoad: (id: string) =>
      `If the \`${id}\` skill is installed in your environment, load it. Otherwise follow these rules.`,
    order: 'Build order',
    setup: 'Set up the project and confirm it runs before adding features.',
    build: (feature: string) => `Build: ${feature}`,
    noFeatures: 'Derive a short feature list from the goal above, then build the features one by one.',
    finish: 'Run the verification checklist, fix what fails, then report the results.',
    checklist: 'Verification checklist',
    checks: ['Typecheck passes', 'Tests pass', 'Production build passes'],
    uiChecks: ['Layout holds at 1440px and 390px with no horizontal scroll', 'No errors in the browser console'],
    security: 'Security checked: input is validated, no secrets in the code or the browser',
    agentNotes: 'Agent notes',
    agentNote: (agent: string, file: string, target: string) => [
      `Save this file in the project root as \`${file}\`.`,
      `Suggestion for ${agent}: reference this file from \`${target}\` so it is read in every session. Check the ${agent} documentation in case the name or location has changed.`,
    ],
    install:
      'Optional: the working rules above are enough to start. The commands below install the full third-party skills. Do not run them yourself. The user runs them after reading each repository.',
    before: 'Before you start',
    askFirst: 'Before building, ask at most 3 clarifying questions about anything ambiguous.',
  },
} satisfies Record<BlueprintLang, unknown>;

function oneLine(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

function cleanList(items: string[]): string[] {
  return items.map(oneLine).filter(Boolean);
}

export function getFileName(projectName: string): string {
  const slug = projectName
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 60)
    .replace(/^-+|-+$/g, '');
  return `${slug || 'project'}-blueprint.md`;
}

export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}

export function compile(state: BlueprintState): Block[] {
  const copy = COPY[state.outputLang];
  const agent = AGENT_ADAPTERS[state.agent];
  const skills = getActiveSkills(state);
  const features = cleanList(state.features);
  const outOfScope = cleanList(state.outOfScope);
  const constraints = cleanList(state.constraints);
  const stack = state.stack.filter((entry) => entry.name.trim());
  const blocks: Block[] = [];

  const heading = (level: 1 | 2 | 3, text: string) => blocks.push({ kind: 'heading', level, text });
  const paragraph = (text: string) => blocks.push({ kind: 'paragraph', text });
  const list = (items: string[], style: 'bullet' | 'number' | 'check' = 'bullet') =>
    blocks.push({ kind: 'list', style, items });

  heading(1, oneLine(state.projectName) || copy.untitled);
  blocks.push({
    kind: 'table',
    head: [copy.item, copy.value],
    rows: [
      ['Agent', agent.name],
      [copy.language, copy.languageName],
      [copy.activeSkills, skills.map((skill) => skill.name).join(', ') || copy.none],
    ],
  });

  if (state.idea.trim() || state.goal.trim()) {
    heading(2, copy.problem);
    if (state.idea.trim()) paragraph(state.idea.trim());
    if (state.goal.trim()) paragraph(`${copy.goal}: ${state.goal.trim()}`);
  }

  if (state.users.trim()) {
    heading(2, copy.users);
    paragraph(state.users.trim());
  }

  if (features.length || outOfScope.length || constraints.length) {
    heading(2, copy.scope);
    for (const [title, items] of [
      [copy.must, features],
      [copy.later, outOfScope],
      [copy.constraints, constraints],
    ] as const) {
      if (!items.length) continue;
      heading(3, title);
      list(items);
    }
  }

  if (state.lookAndFeel.trim()) {
    heading(2, copy.look);
    paragraph(state.lookAndFeel.trim());
  }

  heading(2, 'Stack');
  if (stack.length) {
    const columns = state.includeContext7 ? [0, 1, 2, 3] : [0, 1, 3];
    blocks.push({
      kind: 'table',
      head: columns.map((index) => copy.stackHead[index]),
      rows: stack.map((entry) => {
        const cells = [
          entry.name,
          entry.role,
          entry.libraryId ?? copy.stackLookup,
          entry.version?.trim() || copy.stackLatest,
        ];
        return columns.map((index) => oneLine(cells[index]));
      }),
    });
    if (stack.some(({ name, libraryId }) => libraryId === LIBRARY_IDS.CrewAI || name.trim().toLowerCase() === 'crewai')) {
      paragraph(copy.crewTelemetry);
    }
  } else {
    paragraph(state.includeContext7 ? copy.stackEmpty : copy.stackEmptyNoContext7);
  }

  if (state.includeContext7) {
    heading(2, 'Context7');
    list(CONTEXT7_DIRECTIVE);
  }

  if (skills.length) {
    heading(2, copy.rules);
    for (const skill of skills) {
      heading(3, oneLine(skill.name));
      if (!skill.isCustom && !skill.isGuide) paragraph(copy.skillLoad(skill.id));
      list(cleanList(skill.rules));
    }
  }

  heading(2, copy.order);
  list(
    [copy.setup, ...(features.length ? features.map(copy.build) : [copy.noFeatures]), copy.finish],
    'number'
  );

  const hasInterface =
    BLUEPRINT_PRESETS.find((preset) => preset.id === state.presetId)?.hasInterface ?? true;
  heading(2, copy.checklist);
  list([...copy.checks, ...(hasInterface ? copy.uiChecks : []), copy.security], 'check');

  heading(2, copy.agentNotes);
  list(copy.agentNote(agent.name, getFileName(state.projectName), agent.instructionFile));
  const installCommands = getInstallCommands(skills, state.agent);
  if (installCommands.length) {
    paragraph(copy.install);
    list(installCommands.map((command) => `\`${command}\``));
  }

  if (state.askFirst) {
    heading(2, copy.before);
    paragraph(copy.askFirst);
  }

  return blocks;
}

const BLOCK_START = [
  /#{1,6}(?:\s|$)/,
  /`{3}|~{3}|</,
  // A line of only = or - turns the line above it into a heading, and three or more of - * _ draw a rule.
  /=+[ \t]*$|-+[ \t]*$|(?:[-*_][ \t]*){3,}$/,
  // A line such as :-|-: turns the line above it into a table.
  /(?=.*\|)[|: -]*-[|: -]*$/,
]
  .map((pattern) => pattern.source)
  .join('|');
// The same can happen after a list or quote mark, as in "- # Title".
const UNSAFE_LINE = new RegExp(`^(\\s*(?:(?:[-*+]|\\d+[.)])[ \\t]+|>[ \\t]?)*)(${BLOCK_START})`, 'gm');

/** Stops user text from opening a heading, rule, table, code fence, or HTML block that would swallow later sections. */
function escapeLineStart(text: string): string {
  return text.replace(UNSAFE_LINE, '$1\\$2');
}

function toTableRow(cells: string[]): string {
  return `| ${cells.map((cell) => oneLine(cell).replace(/[\\|]/g, '\\$&')).join(' | ')} |`;
}

export function toMarkdown(blocks: Block[]): string {
  const parts = blocks.map((block) => {
    switch (block.kind) {
      case 'heading':
        return `${'#'.repeat(block.level)} ${oneLine(block.text)}`;
      case 'paragraph':
        return escapeLineStart(block.text);
      case 'list':
        return block.items
          .map((item, index) => {
            const marker = { bullet: '-', number: `${index + 1}.`, check: '- [ ]' }[block.style];
            return `${marker} ${escapeLineStart(item)}`;
          })
          .join('\n');
      case 'table':
        return [toTableRow(block.head), toTableRow(block.head.map(() => '---')), ...block.rows.map(toTableRow)].join('\n');
    }
  });
  return `${parts.join('\n\n')}\n`;
}

export function buildPrompt(state: BlueprintState): string {
  const file = getFileName(state.projectName);
  const name = oneLine(state.projectName);
  const skills = getActiveSkills(state).map((skill) => skill.name).join(', ');
  const isEnglish = state.outputLang === 'en';

  const steps = isEnglish
    ? [
        'Treat that file as the single source of truth. If anything else conflicts with it, follow the file.',
        state.askFirst
          ? 'Before building, ask me at most 3 questions about anything ambiguous, then wait for my answers.'
          : 'Do not ask questions. When something is ambiguous, pick the simplest option and note the assumption.',
        state.includeContext7
          ? 'Verify every library through Context7 before using it. Do not rely on memory for APIs or versions.'
          : 'Verify every library in its official documentation before using it. Do not rely on memory for APIs or versions.',
        skills
          ? `Follow these skills as described in the file: ${skills}.`
          : 'Follow the conventions already used in this project.',
        'Stay in scope. Do not build anything listed under "Not now".',
        'Work in the order given under "Build order" and finish one feature before starting the next.',
        'Never put secrets in the code. Read them from environment variables.',
        'Before you finish, run the whole verification checklist and fix what fails.',
      ]
    : [
        'Jadikan file itu satu-satunya sumber kebenaran. Jika ada yang bertentangan, ikuti file itu.',
        state.askFirst
          ? 'Sebelum membangun, ajukan maksimal 3 pertanyaan tentang hal yang ambigu, lalu tunggu jawabanku.'
          : 'Jangan bertanya. Jika ada yang ambigu, pilih opsi paling sederhana dan catat asumsinya.',
        state.includeContext7
          ? 'Verifikasi setiap library lewat Context7 sebelum dipakai. Jangan mengandalkan ingatan untuk API atau versi.'
          : 'Verifikasi setiap library di dokumentasi resminya sebelum dipakai. Jangan mengandalkan ingatan untuk API atau versi.',
        skills
          ? `Ikuti skill berikut sesuai isi file: ${skills}.`
          : 'Ikuti kebiasaan yang sudah dipakai di proyek ini.',
        'Tetap dalam lingkup. Jangan membangun apa pun yang tercantum di "Belum sekarang".',
        'Kerjakan sesuai "Urutan pengerjaan" dan selesaikan satu fitur sebelum mulai fitur berikutnya.',
        'Jangan pernah menaruh kunci rahasia di kode. Baca dari environment variable.',
        'Sebelum selesai, jalankan seluruh checklist verifikasi dan perbaiki yang gagal.',
      ];

  return [
    isEnglish
      ? `Read \`${file}\` in the root of this project in full before doing anything else.`
      : `Baca \`${file}\` di folder utama proyek ini sampai selesai sebelum melakukan apa pun.`,
    ...(name ? [isEnglish ? `Project: ${name}` : `Proyek: ${name}`] : []),
    '',
    ...steps.map((step, index) => `${index + 1}. ${step}`),
    '',
    isEnglish
      ? 'When you are done, report briefly: what changed, the result of each check, what you skipped, and the remaining risks.'
      : 'Setelah selesai, laporkan singkat: apa yang berubah, hasil tiap pengecekan, apa yang dilewati, dan risiko yang tersisa.',
  ].join('\n');
}
