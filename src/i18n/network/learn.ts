import type { LocalizedText } from '../../types/index.ts';

export interface LearnCopy {
  levelFilter: string;
  vendorFilter: string;
  all: string;
  basic: string;
  intermediate: string;
  anyVendor: string;
  resultCount: (count: number) => string;
  topology: string;
  commandLabel: (label: string) => string;
  copy: string;
  copied: string;
  copyFailed: string;
  openLab: string;
  emptyTitle: string;
  emptyBody: string;
  showAll: string;
}

export const LEARN_COPY: Record<keyof LocalizedText, LearnCopy> = {
  id: {
    levelFilter: 'Tingkat',
    vendorFilter: 'Vendor',
    all: 'Semua',
    basic: 'Dasar',
    intermediate: 'Menengah',
    anyVendor: 'Lintas Vendor',
    resultCount: (count) => `${count} modul ditampilkan`,
    topology: 'Susunan jaringan contoh',
    commandLabel: (label) => `Perintah: ${label}`,
    copy: 'Salin',
    copied: 'Tersalin',
    copyFailed: 'Perintah tidak bisa disalin otomatis. Pilih teksnya, lalu salin manual.',
    openLab: 'Coba lab terkait',
    emptyTitle: 'Belum ada modul untuk pilihan ini',
    emptyBody: 'Ganti tingkat atau vendor, atau lihat semua modul.',
    showAll: 'Tampilkan semua',
  },
  en: {
    levelFilter: 'Level',
    vendorFilter: 'Vendor',
    all: 'All',
    basic: 'Basic',
    intermediate: 'Intermediate',
    anyVendor: 'Any vendor',
    resultCount: (count) => `${count} ${count === 1 ? 'module' : 'modules'} shown`,
    topology: 'Example network layout',
    commandLabel: (label) => `Commands: ${label}`,
    copy: 'Copy',
    copied: 'Copied',
    copyFailed: 'The commands could not be copied. Select the text and copy it yourself.',
    openLab: 'Try the related lab',
    emptyTitle: 'No module matches this choice yet',
    emptyBody: 'Change the level or vendor, or show every module.',
    showAll: 'Show all',
  },
};
