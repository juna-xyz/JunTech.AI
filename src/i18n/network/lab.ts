const id = {
  listTitle: 'Daftar lab',
  selectLabel: 'Pilih lab',
  progress: '{done} dari {total} selesai',
  progressLabel: 'Lab yang sudah selesai',
  solvedMark: 'selesai',
  clear: 'Hapus progres',
  clearQuestion: 'Hapus semua tanda selesai? Lab yang sudah beres akan mulai dari awal lagi.',
  clearConfirm: 'Ya, hapus',
  cancel: 'Batal',
  levelBasic: 'Dasar',
  levelIntermediate: 'Menengah',

  symptom: 'Keluhan',
  goal: 'Tujuan',
  topologyBroken: 'Sambungan putus di antara {from} dan {to}.',
  topologyFixed: 'Semua sambungan sudah tersambung.',

  notice: 'Simulasi edukasi di browser, bukan router sungguhan. Hanya perintah yang dibutuhkan lab ini yang dikenali.',
  terminalLabel: 'Layar terminal',
  terminalStart: 'Ketik help, atau ketuk salah satu perintah di bawah.',
  commandLabel: 'Ketik perintah',
  run: 'Jalankan',
  quickCommands: 'Perintah cepat',

  objectives: 'Yang harus tercapai',
  met: 'sudah terpenuhi',
  notMet: 'belum terpenuhi',
  announceMet: 'Terpenuhi: {label}.',
  announceNotMet: 'Jadi belum terpenuhi: {label}.',
  announceReset: 'Skenario diulang dari awal.',

  solvedTitle: 'Lab selesai',
  solvedBody: 'Semua target tercapai.',
  nextLab: 'Lanjut: {title}',
  allSolved: 'Semua lab selesai',
};

const en: Record<keyof typeof id, string> = {
  listTitle: 'Lab list',
  selectLabel: 'Choose a lab',
  progress: '{done} of {total} solved',
  progressLabel: 'Labs solved',
  solvedMark: 'solved',
  clear: 'Clear progress',
  clearQuestion: 'Clear every solved mark? Finished labs will start over.',
  clearConfirm: 'Yes, clear',
  cancel: 'Cancel',
  levelBasic: 'Basic',
  levelIntermediate: 'Intermediate',

  symptom: 'Complaint',
  goal: 'Goal',
  topologyBroken: 'The connection breaks between {from} and {to}.',
  topologyFixed: 'Every link is connected.',

  notice: 'A learning simulation in your browser, not a real router. It only knows the commands this lab needs.',
  terminalLabel: 'Terminal screen',
  terminalStart: 'Type help, or tap one of the commands below.',
  commandLabel: 'Type a command',
  run: 'Run',
  quickCommands: 'Quick commands',

  objectives: 'What needs to work',
  met: 'met',
  notMet: 'not met',
  announceMet: 'Met: {label}.',
  announceNotMet: 'No longer met: {label}.',
  announceReset: 'The scenario started over.',

  solvedTitle: 'Lab solved',
  solvedBody: 'Every target is met.',
  nextLab: 'Next: {title}',
  allSolved: 'All labs solved',
};

export const LAB_COPY = { id, en };

export type LabCopy = typeof en;
