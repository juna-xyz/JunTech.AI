import type { BlueprintLang, BlueprintStackEntry, BlueprintState } from '../../types/index.ts';
import { findLibraryId } from './libraryIds.ts';

interface PresetContent {
  features: string[];
  outOfScope: string[];
  constraints: string[];
  lookAndFeel: string;
  stack: Array<{ name: string; role: string }>;
}

export interface BlueprintPreset {
  id: 'web-app' | 'landing' | 'api' | 'agent-cli' | 'store-dashboard' | 'portfolio';
  hasInterface: boolean;
  skillIds: string[];
  /** The default skills before version 5.2, so a starter opened back then still counts as untouched. */
  formerSkillIds?: string[];
  content: Record<BlueprintLang, PresetContent>;
}

/** What /api/blueprint-expand returns. Every field may be missing. */
export interface BlueprintSuggestion {
  projectName?: string;
  goal?: string;
  users?: string;
  features?: string[];
  outOfScope?: string[];
  constraints?: string[];
  lookAndFeel?: string;
  stack?: Array<{ name: string; role: string }>;
}

export const BLUEPRINT_PRESETS: BlueprintPreset[] = [
  {
    id: 'web-app',
    hasInterface: true,
    skillIds: ['ponytail', 'ui-ux-pro-max', 'impeccable', 'frontend-design', 'security-and-hardening'],
    formerSkillIds: ['ponytail', 'ui-ux-pro-max', 'impeccable', 'frontend-design'],
    content: {
      id: {
        features: [
          'Pengguna bisa mendaftar, masuk, dan keluar',
          'Pengguna bisa menambah, melihat, mengubah, dan menghapus datanya',
          'Dashboard berisi ringkasan data terbaru',
        ],
        outOfScope: ['Pembayaran', 'Aplikasi mobile terpisah'],
        constraints: ['Nyaman dipakai di HP dan laptop', 'Setiap pengguna hanya bisa melihat datanya sendiri'],
        lookAndFeel: 'Rapi dan tenang, dengan data yang mudah dibaca sekilas.',
        stack: [
          { name: 'Next.js', role: 'Kerangka aplikasi web' },
          { name: 'TypeScript', role: 'Bahasa pemrograman' },
          { name: 'Tailwind CSS', role: 'Tampilan' },
        ],
      },
      en: {
        features: [
          'Users can sign up, sign in, and sign out',
          'Users can add, view, edit, and delete their own data',
          'A dashboard with a summary of recent data',
        ],
        outOfScope: ['Payments', 'A separate mobile app'],
        constraints: ['Works well on phones and laptops', 'Each user can only see their own data'],
        lookAndFeel: 'Tidy and calm, with data that is easy to read at a glance.',
        stack: [
          { name: 'Next.js', role: 'Web application framework' },
          { name: 'TypeScript', role: 'Programming language' },
          { name: 'Tailwind CSS', role: 'Styling' },
        ],
      },
    },
  },
  {
    id: 'landing',
    hasInterface: true,
    skillIds: ['ponytail', 'frontend-design', 'impeccable', 'ui-ux-pro-max'],
    content: {
      id: {
        features: [
          'Bagian pembuka yang menjelaskan apa yang ditawarkan',
          'Penjelasan manfaat atau layanan',
          'Tombol hubungi yang membuka WhatsApp atau email',
        ],
        outOfScope: ['Akun pengguna', 'Keranjang belanja'],
        constraints: ['Terbuka cepat di koneksi HP yang lambat', 'Mudah ditemukan di mesin pencari'],
        lookAndFeel: 'Satu halaman dengan satu pesan utama yang menonjol.',
        stack: [
          { name: 'Astro', role: 'Kerangka situs' },
          { name: 'Tailwind CSS', role: 'Tampilan' },
        ],
      },
      en: {
        features: [
          'An opening section that explains the offer',
          'A section about the benefits or services',
          'A contact button that opens WhatsApp or email',
        ],
        outOfScope: ['User accounts', 'Shopping cart'],
        constraints: ['Loads fast on slow mobile connections', 'Easy to find through search engines'],
        lookAndFeel: 'One page with a single main message that stands out.',
        stack: [
          { name: 'Astro', role: 'Site framework' },
          { name: 'Tailwind CSS', role: 'Styling' },
        ],
      },
    },
  },
  {
    id: 'api',
    hasInterface: false,
    skillIds: ['ponytail', 'test-driven-development', 'api-and-interface-design', 'security-and-hardening'],
    formerSkillIds: ['ponytail'],
    content: {
      id: {
        features: [
          'Endpoint untuk membuat, membaca, mengubah, dan menghapus data',
          'Validasi semua input dengan pesan error yang jelas',
          'Endpoint untuk mengecek apakah layanan berjalan',
        ],
        outOfScope: ['Halaman web atau panel admin'],
        constraints: ['Kunci rahasia hanya dibaca dari environment variable', 'Jumlah permintaan per pengguna dibatasi'],
        lookAndFeel: '',
        stack: [
          { name: 'Node.js', role: 'Menjalankan server' },
          { name: 'TypeScript', role: 'Bahasa pemrograman' },
        ],
      },
      en: {
        features: [
          'Endpoints to create, read, update, and delete data',
          'Validation for every input, with clear error messages',
          'An endpoint that reports whether the service is running',
        ],
        outOfScope: ['Web pages or an admin panel'],
        constraints: ['Secrets are read only from environment variables', 'Requests per user are rate limited'],
        lookAndFeel: '',
        stack: [
          { name: 'Node.js', role: 'Server runtime' },
          { name: 'TypeScript', role: 'Programming language' },
        ],
      },
    },
  },
  {
    id: 'agent-cli',
    hasInterface: false,
    skillIds: ['ponytail', 'code-deslop'],
    content: {
      id: {
        features: [
          'Satu perintah utama yang menjalankan tugas dari awal sampai selesai',
          'Perintah bantuan yang menjelaskan semua pilihan',
          'Pesan error yang menjelaskan cara memperbaikinya',
        ],
        outOfScope: ['Tampilan grafis'],
        constraints: ['Meminta konfirmasi sebelum menghapus atau menimpa file', 'Berjalan di Windows, macOS, dan Linux'],
        lookAndFeel: '',
        stack: [{ name: 'TypeScript', role: 'Bahasa pemrograman' }],
      },
      en: {
        features: [
          'One main command that runs the task from start to finish',
          'A help command that explains every option',
          'Error messages that explain how to fix the problem',
        ],
        outOfScope: ['Graphical interface'],
        constraints: ['Asks for confirmation before deleting or overwriting files', 'Runs on Windows, macOS, and Linux'],
        lookAndFeel: '',
        stack: [{ name: 'TypeScript', role: 'Programming language' }],
      },
    },
  },
  {
    id: 'store-dashboard',
    hasInterface: true,
    skillIds: ['ponytail', 'ui-ux-pro-max', 'impeccable', 'break-ui', 'security-and-hardening'],
    formerSkillIds: ['ponytail', 'ui-ux-pro-max', 'impeccable', 'break-ui'],
    content: {
      id: {
        features: [
          'Ringkasan penjualan hari ini dan minggu ini',
          'Daftar pesanan yang bisa dicari dan disaring',
          'Peringatan saat stok barang hampir habis',
        ],
        outOfScope: ['Kasir di tempat', 'Laporan pajak'],
        constraints: ['Angka tetap terbaca di HP', 'Hanya pegawai toko yang bisa masuk'],
        lookAndFeel: 'Padat tapi tertata, angka penting paling mudah ditemukan.',
        stack: [
          { name: 'Next.js', role: 'Kerangka aplikasi web' },
          { name: 'Supabase', role: 'Database dan login' },
          { name: 'Tailwind CSS', role: 'Tampilan' },
        ],
      },
      en: {
        features: [
          "A summary of today's and this week's sales",
          'An order list that can be searched and filtered',
          'A warning when an item is almost out of stock',
        ],
        outOfScope: ['In-store checkout', 'Tax reports'],
        constraints: ['Numbers stay readable on a phone', 'Only store staff can sign in'],
        lookAndFeel: 'Dense but organized, with the key numbers easiest to find.',
        stack: [
          { name: 'Next.js', role: 'Web application framework' },
          { name: 'Supabase', role: 'Database and sign-in' },
          { name: 'Tailwind CSS', role: 'Styling' },
        ],
      },
    },
  },
  {
    id: 'portfolio',
    hasInterface: true,
    skillIds: ['ponytail', 'frontend-design', 'design-taste-frontend', 'emil-design-eng'],
    content: {
      id: {
        features: [
          'Pembuka singkat tentang siapa kamu dan apa yang kamu kerjakan',
          'Tiga karya pilihan dengan cerita prosesnya',
          'Cara menghubungi yang jelas',
        ],
        outOfScope: ['Blog', 'Panel admin'],
        constraints: ['Terbuka cepat di koneksi HP yang lambat', 'Gambar punya teks pengganti'],
        lookAndFeel: 'Karya jadi pusat perhatian, elemen lain mendukung dengan tenang.',
        stack: [
          { name: 'Astro', role: 'Kerangka situs' },
          { name: 'Tailwind CSS', role: 'Tampilan' },
        ],
      },
      en: {
        features: [
          'A short intro about who you are and what you do',
          'Three selected projects with the story behind them',
          'A clear way to get in touch',
        ],
        outOfScope: ['Blog', 'Admin panel'],
        constraints: ['Loads fast on slow mobile connections', 'Images have alternative text'],
        lookAndFeel: 'The work is the center of attention and everything else stays quiet.',
        stack: [
          { name: 'Astro', role: 'Site framework' },
          { name: 'Tailwind CSS', role: 'Styling' },
        ],
      },
    },
  },
];

export function createId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function toStackEntries(items: Array<{ name: string; role: string }>): BlueprintStackEntry[] {
  return items.map(({ name, role }) => {
    const libraryId = findLibraryId(name);
    return { id: createId(), name, role, ...(libraryId && { libraryId }) };
  });
}

/** An unknown preset id, such as "blank", starts an empty project. */
export function createBlueprint(presetId: string, lang: BlueprintLang): BlueprintState {
  const preset = BLUEPRINT_PRESETS.find((item) => item.id === presetId);
  const content = preset?.content[lang];
  return {
    id: createId(),
    updatedAt: new Date().toISOString(),
    outputLang: lang,
    agent: 'claude-code',
    presetId: preset?.id ?? 'blank',
    projectName: '',
    idea: '',
    goal: '',
    users: '',
    features: content ? [...content.features] : [],
    outOfScope: content ? [...content.outOfScope] : [],
    constraints: content ? [...content.constraints] : [],
    lookAndFeel: content?.lookAndFeel ?? '',
    stack: content ? toStackEntries(content.stack) : [],
    enabledSkillIds: preset ? [...preset.skillIds] : ['ponytail'],
    customSkills: [],
    includeContext7: true,
    askFirst: true,
  };
}

/**
 * Applies an AI suggestion without touching anything the user wrote.
 * Example text that still matches the preset counts as untouched.
 */
export function mergeSuggestion(
  state: BlueprintState,
  suggestion: BlueprintSuggestion
): Partial<BlueprintState> {
  const examples = Object.values(
    BLUEPRINT_PRESETS.find((item) => item.id === state.presetId)?.content ?? {}
  );
  const patch: Partial<BlueprintState> = {};

  for (const field of ['projectName', 'goal', 'users'] as const) {
    if (!state[field].trim() && suggestion[field]) patch[field] = suggestion[field];
  }

  const look = state.lookAndFeel.trim();
  if (suggestion.lookAndFeel && (!look || examples.some((item) => item.lookAndFeel === look))) {
    patch.lookAndFeel = suggestion.lookAndFeel;
  }

  for (const field of ['features', 'outOfScope', 'constraints'] as const) {
    const current = state[field].filter((item) => item.trim()).join('\n');
    const untouched = !current || examples.some((item) => item[field].join('\n') === current);
    if (untouched && suggestion[field]?.length) patch[field] = suggestion[field];
  }

  const describe = (stack: Array<{ name: string; role: string }>) =>
    stack.map((entry) => `${entry.name}\n${entry.role}`).join('\n');
  const stackUntouched =
    state.stack.every((entry) => (!entry.libraryId || entry.libraryId === findLibraryId(entry.name)) && !entry.version) &&
    (!state.stack.length || examples.some((item) => describe(item.stack) === describe(state.stack)));
  if (stackUntouched && suggestion.stack?.length) patch.stack = toStackEntries(suggestion.stack);

  return patch;
}
