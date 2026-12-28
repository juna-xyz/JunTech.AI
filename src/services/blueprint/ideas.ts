import type { BlueprintLang, BlueprintState } from '../../types/index.ts';
import { createBlueprint, type BlueprintPreset } from './presets.ts';

const NAME_FROM_IDEA_LENGTH = 40;

interface IdeaContent {
  label: string;
  idea: string;
  users: string;
  features: string[];
}

export interface IdeaExample {
  id: string;
  presetId: BlueprintPreset['id'];
  content: Record<BlueprintLang, IdeaContent>;
}

export const IDEA_EXAMPLES: IdeaExample[] = [
  {
    id: 'coffee-pos',
    presetId: 'web-app',
    content: {
      id: {
        label: 'Kasir warung kopi',
        idea: 'Kasir untuk warung kopi. Pesanan dicatat dari HP dan total penjualan terlihat setiap malam.',
        users: 'Pemilik warung kopi dan satu atau dua pegawainya',
        features: ['Catat pesanan dan hitung total bayar', 'Atur menu dan harga', 'Lihat penjualan hari ini'],
      },
      en: {
        label: 'Coffee stall cashier',
        idea: 'A cashier app for a coffee stall. Orders are logged on a phone and total sales show up every night.',
        users: 'The owner of a coffee stall and one or two staff',
        features: ['Log orders and work out the total', 'Edit the menu and prices', "See today's sales"],
      },
    },
  },
  {
    id: 'business-site',
    presetId: 'landing',
    content: {
      id: {
        label: 'Web profil bisnis',
        idea: 'Halaman profil untuk usaha jahit rumahan supaya calon pelanggan percaya dan langsung menghubungi.',
        users: 'Calon pelanggan yang mencari penjahit di kotanya',
        features: ['Foto hasil jahitan', 'Daftar layanan dan kisaran harga', 'Tombol pesan lewat WhatsApp'],
      },
      en: {
        label: 'Small business site',
        idea: 'A profile page for a home tailoring business, so visitors trust it and get in touch.',
        users: 'People looking for a tailor in their city',
        features: ['Photos of finished work', 'Services with a price range', 'A button to order on WhatsApp'],
      },
    },
  },
  {
    id: 'catalog-api',
    presetId: 'api',
    content: {
      id: {
        label: 'API katalog produk',
        idea: 'API katalog produk toko bangunan, dipakai bersama oleh website dan aplikasi kasir.',
        users: 'Pengembang website dan aplikasi kasir toko',
        features: ['Cari produk berdasarkan nama atau kategori', 'Ubah harga dan stok', 'Tolak data yang tidak lengkap'],
      },
      en: {
        label: 'Product catalog API',
        idea: 'A product catalog API for a hardware store, shared by its website and its cashier app.',
        users: 'Developers of the store website and cashier app',
        features: ['Find products by name or category', 'Update prices and stock', 'Reject incomplete data'],
      },
    },
  },
  {
    id: 'reminder-bot',
    presetId: 'agent-cli',
    content: {
      id: {
        label: 'Bot pengingat tugas',
        idea: 'Bot yang mengingatkan tugas kuliah sehari sebelum batas waktu.',
        users: 'Mahasiswa yang punya banyak tugas dengan batas waktu berbeda',
        features: ['Tambah tugas dan batas waktunya', 'Kirim pengingat sehari sebelumnya', 'Tandai tugas yang sudah selesai'],
      },
      en: {
        label: 'Homework reminder bot',
        idea: 'A bot that reminds students about homework one day before it is due.',
        users: 'Students juggling homework with different due dates',
        features: ['Add homework with a due date', 'Send a reminder one day before', 'Mark homework as done'],
      },
    },
  },
];

const PRESET_HINTS: Array<[BlueprintPreset['id'], RegExp]> = [
  // "api" is also the Indonesian word for fire, so on its own it only counts in capitals.
  ['api', /\bAPI\b/],
  ['api', /\b(rest(ful)?[ -]?api|an api|api (publik|endpoint|server|for)|backend|endpoint|webhook|microservice)\b/i],
  ['agent-cli', /\b(bot|cli|agent|script|skrip|scraper|otomasi|automation)\b/i],
  ['portfolio', /\b(portofolio|portfolio|cv|resume)\b/i],
  ['landing', /\b(landing|profil|profile|promosi|undangan|invitation|company)\b/i],
  ['store-dashboard', /\b(dashboard|dasbor|laporan|stok|report|inventory)\b/i],
];

/** A web app is the most common request, and every example the preset fills in stays editable. */
export function guessPreset(idea: string): BlueprintPreset['id'] {
  return PRESET_HINTS.find(([, pattern]) => pattern.test(idea))?.[0] ?? 'web-app';
}

export function createFromExample(example: IdeaExample, lang: BlueprintLang): BlueprintState {
  const { label, idea, users, features } = example.content[lang];
  return { ...createBlueprint(example.presetId, lang), projectName: label, idea, users, features: [...features] };
}

export function createFromIdea(text: string, lang: BlueprintLang): BlueprintState {
  const idea = text.trim();
  return {
    ...createBlueprint(guessPreset(idea), lang),
    idea,
    projectName: idea.length <= NAME_FROM_IDEA_LENGTH ? idea.replace(/\s+/g, ' ') : '',
  };
}
