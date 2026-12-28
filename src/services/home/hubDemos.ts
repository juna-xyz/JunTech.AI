import type { LocalizedText } from '../../types/index.ts';

export interface MessagePart {
  id: string;
  text: LocalizedText;
  /** Why the part is suspicious. Harmless parts have none. */
  reason?: LocalizedText;
}

export const SCAM_MESSAGE: MessagePart[] = [
  { id: 'greeting', text: { id: 'Yth. Nasabah,', en: 'Dear customer,' } },
  { id: 'subject', text: { id: 'rekening Anda', en: 'your account' } },
  {
    id: 'deadline',
    text: { id: 'diblokir 15 menit lagi.', en: 'locks in 15 minutes.' },
    reason: {
      id: 'Batas waktu yang mepet dibuat supaya kamu panik dan tidak sempat memeriksa.',
      en: 'A tight deadline is there to make you panic, so you skip checking.',
    },
  },
  { id: 'cancel', text: { id: 'Untuk membatalkan,', en: 'To cancel,' } },
  {
    id: 'otp',
    text: { id: 'kirim kode OTP', en: 'send your OTP code' },
    reason: {
      id: 'Kode OTP adalah kunci akunmu. Bank tidak pernah memintanya lewat pesan.',
      en: 'An OTP code is the key to your account. A bank never asks for it in a message.',
    },
  },
  { id: 'or', text: { id: 'atau buka', en: 'or open' } },
  {
    id: 'link',
    text: { id: 'bank-aman.example', en: 'safe-bank.example' },
    reason: {
      id: 'Alamat ini bukan milik bank. Buka aplikasi bank sendiri, jangan lewat tautan di pesan.',
      en: 'This address does not belong to a bank. Open your banking app yourself, not through a link.',
    },
  },
  { id: 'thanks', text: { id: 'Terima kasih.', en: 'Thank you.' } },
];

export interface GatewayOption {
  id: 'empty' | 'unused' | 'router';
  /** An empty address is labelled by the interface. */
  address: string;
  /** Links the packet crosses before it stops: laptop to switch, router, then internet. */
  hops: 0 | 1 | 3;
  output: string;
  explanation: LocalizedText;
}

/** Addresses come from the ranges reserved for private networks and documentation. */
export const PING_TARGET = '203.0.113.10';

export const GATEWAY_OPTIONS: GatewayOption[] = [
  {
    id: 'empty',
    address: '',
    hops: 0,
    output: 'connect: Network is unreachable',
    explanation: {
      id: 'Tanpa gateway, laptop tidak tahu jalan keluar dari jaringannya sendiri. Paket tidak pernah berangkat.',
      en: 'Without a gateway, the laptop knows no way out of its own network. The packet never leaves.',
    },
  },
  {
    id: 'unused',
    address: '192.168.10.99',
    hops: 1,
    output: 'From 192.168.10.5: Destination Host Unreachable',
    explanation: {
      id: 'Tidak ada perangkat di alamat itu, jadi tidak ada yang meneruskan paket. Perjalanan berhenti di switch.',
      en: 'No device uses that address, so nothing forwards the packet. The trip ends at the switch.',
    },
  },
  {
    id: 'router',
    address: '192.168.10.1',
    hops: 3,
    output: `64 bytes from ${PING_TARGET}: icmp_seq=1 ttl=56 time=18 ms`,
    explanation: {
      id: 'Ini alamat router. Paket diteruskan ke internet dan balasannya kembali ke laptop.',
      en: 'This is the router. It forwards the packet to the internet, and the reply comes back.',
    },
  },
];
