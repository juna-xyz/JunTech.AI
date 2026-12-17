import type { QrisSamplePreset } from '../../types/index.ts';
import { buildQrisPayloadWithCrc } from './qrisParser.ts';

function tlv(tag: string, value: string): string {
  const len = value.length.toString().padStart(2, '0');
  return `${tag}${len}${value}`;
}

// Preset 1: Valid Fictional Static QRIS — Warung Kopi Nusantara (Bandung)
const VALID_WARUNG_BODY = [
  tlv('00', '01'),
  tlv('01', '11'),
  tlv(
    '26',
    [
      tlv('00', 'ID.CO.GOPAY.WWW'),
      tlv('01', '9360091430000012345'),
      tlv('02', 'G000012345'),
      tlv('03', 'UMI'),
    ].join('')
  ),
  tlv(
    '51',
    [
      tlv('00', 'ID.CO.QRIS.WWW'),
      tlv('02', 'ID1026000012345'),
      tlv('03', 'UMI'),
    ].join('')
  ),
  tlv('52', '5814'),
  tlv('53', '360'),
  tlv('58', 'ID'),
  tlv('59', 'WARUNG KOPI NUSANTARA'),
  tlv('60', 'BANDUNG'),
  tlv('61', '40115'),
].join('');

// Preset 2: Simulated "Stiker QRIS Timpa" at Mosque Donation Box (mismatch merchant + locked amount on static QRIS)
const TAMPERED_DONATION_BODY = [
  tlv('00', '01'),
  tlv('01', '11'),
  tlv(
    '26',
    [
      tlv('00', 'ID.DANA.WWW'),
      tlv('01', '9360091530000098765'),
      tlv('02', 'D000098765'),
      tlv('03', 'URE'),
    ].join('')
  ),
  tlv(
    '51',
    [
      tlv('00', 'ID.CO.QRIS.WWW'),
      tlv('02', 'ID1026000098765'),
      tlv('03', 'URE'),
    ].join('')
  ),
  tlv('52', '5999'),
  tlv('53', '360'),
  tlv('54', '150000'),
  tlv('58', 'ID'),
  tlv('59', 'PERORANGAN RESTORASI JAYA'),
  tlv('60', 'JAKARTA SELATAN'),
  tlv('61', '12190'),
].join('');

export const QRIS_SAMPLE_PRESETS: QrisSamplePreset[] = [
  {
    id: 'qris-valid-warung',
    titleId: 'QRIS Statis Valid — Warung Kopi',
    titleEn: 'Valid Static QRIS — Coffee Stall',
    badgeId: 'QRIS Valid',
    badgeEn: 'Valid QRIS',
    riskHint: 'LOW',
    expectedStoreHintId: 'Warung Kopi Nusantara',
    expectedStoreHintEn: 'Warung Kopi Nusantara',
    payload: buildQrisPayloadWithCrc(VALID_WARUNG_BODY),
  },
  {
    id: 'qris-sticker-swap',
    titleId: 'Modus Stiker Timpa Kotak Amal',
    titleEn: 'Donation Box Sticker-Swap Trap',
    badgeId: 'Stiker Timpa',
    badgeEn: 'Sticker Swap',
    riskHint: 'MEDIUM',
    expectedStoreHintId: 'Masjid Al-Ikhlas Bandung',
    expectedStoreHintEn: 'Masjid Al-Ikhlas Bandung',
    payload: buildQrisPayloadWithCrc(TAMPERED_DONATION_BODY),
  },
  {
    id: 'qr-quishing-url',
    titleId: 'QR Phishing Bank (.APK / .XYZ)',
    titleEn: 'Bank Quishing QR (.APK / .XYZ)',
    badgeId: 'Quishing URL',
    badgeEn: 'Quishing URL',
    riskHint: 'HIGH',
    payload: 'http://bca-klik-verifikasi.xyz/klaim-qris.apk',
  },
  {
    id: 'qr-rogue-wifi',
    titleId: 'QR Wi-Fi Publik Otomatis (Evil Twin)',
    titleEn: 'Auto-Join Public Wi-Fi QR',
    badgeId: 'Skema Aksi',
    badgeEn: 'Action Scheme',
    riskHint: 'MEDIUM',
    payload: 'WIFI:T:WPA;S:FREE_KAFE_WIFI_5G;P:kopigratis2026;;',
  },
];
