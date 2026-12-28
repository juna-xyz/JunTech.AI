import type { NetworkTab } from '../../types';

interface ShellCopy {
  navLabel: string;
  tabs: Record<NetworkTab, { label: string; title: string; description: string }>;
}

export const SHELL_COPY: Record<'id' | 'en', ShellCopy> = {
  id: {
    navLabel: 'Bagian Network',
    tabs: {
      learn: {
        label: 'Belajar',
        title: 'Pahami cara jaringan bekerja',
        description: 'Enam materi singkat, dari alamat IP sampai mencari sumber gangguan. Setiap materi punya lab untuk dicoba.',
      },
      lab: {
        label: 'Lab CLI',
        title: 'Perbaiki jaringan yang rusak',
        description: 'Pilih satu masalah, ketik perintahnya, lalu lihat sambungannya pulih. Aman untuk salah coba.',
      },
      calc: {
        label: 'Kalkulator',
        title: 'Kalkulator subnet',
        description: 'Lihat isi sebuah jaringan, atau bagi satu blok alamat untuk beberapa ruangan. Semua dihitung di browsermu.',
      },
      review: {
        label: 'Review Config',
        title: 'Periksa konfigurasi perangkat',
        description: 'Tempel konfigurasi MikroTik, Cisco, atau firewall Linux. Tanda masalahnya langsung muncul beserta cara memperbaikinya.',
      },
    },
  },
  en: {
    navLabel: 'Network sections',
    tabs: {
      learn: {
        label: 'Learn',
        title: 'Understand how networks work',
        description: 'Six short lessons, from IP addresses to finding what broke. Each one comes with a lab to try.',
      },
      lab: {
        label: 'CLI Lab',
        title: 'Repair a broken network',
        description: 'Pick a problem, type the commands, and watch the connection come back. Mistakes are safe here.',
      },
      calc: {
        label: 'Calculator',
        title: 'Subnet calculator',
        description: 'See what fits in a network, or split one address block between several rooms. Everything is computed in your browser.',
      },
      review: {
        label: 'Config Review',
        title: 'Check a device configuration',
        description: 'Paste a MikroTik, Cisco, or Linux firewall configuration. Warning signs show up right away, along with how to fix them.',
      },
    },
  },
};
