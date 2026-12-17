import type { MerchantNameMatchResult, QrInspectionReport } from '../../types/index.ts';

/**
 * Formats an anonymized, family-friendly WhatsApp warning for QRIS/QR findings.
 * Never includes raw NMID, PAN, or clickable live malicious links.
 */
export function formatQrisWhatsAppWarning(
  report: QrInspectionReport,
  merchantMatch?: MerchantNameMatchResult | null
): string {
  const isEn = report.language === 'en';
  const effectiveRisk =
    merchantMatch?.status === 'MISMATCH' ? 'HIGH' : report.riskLevel;

  const riskLabel =
    effectiveRisk === 'HIGH'
      ? isEn
        ? 'HIGH RISK'
        : 'RISIKO TINGGI'
      : effectiveRisk === 'MEDIUM'
        ? isEn
          ? 'MEDIUM RISK'
          : 'RISIKO SEDANG'
        : isEn
          ? 'LOW RISK'
          : 'RISIKO RENDAH';

  const header = isEn
    ? `*JunTech.AI QRIS / QR Safety Alert — ${riskLabel}*`
    : `*Peringatan Cek QRIS / QR JunTech.AI — ${riskLabel}*`;

  const lines: string[] = [header, report.summaryHeading, ''];

  if (report.payloadType === 'QRIS_EMVCO' && report.qris) {
    lines.push(
      isEn
        ? `*QRIS Merchant Readout:* ${report.qris.merchantName || '-'} (${report.qris.merchantCity || '-'})`
        : `*Data Merchant QRIS:* ${report.qris.merchantName || '-'} (${report.qris.merchantCity || '-'})`
    );
    if (merchantMatch && merchantMatch.status === 'MISMATCH') {
      lines.push(
        isEn
          ? `Warning: QRIS merchant name does NOT match expected location "${merchantMatch.expectedName}".`
          : `Peringatan: Nama merchant QRIS TIDAK COCOK dengan nama lokasi "${merchantMatch.expectedName}".`
      );
    }
    lines.push('');
  } else if (report.payloadType === 'URL_LINK' && report.urlInspection) {
    lines.push(
      isEn
        ? `*Defanged Link (Do Not Open):* ${report.urlInspection.displayUrl}`
        : `*Tautan Aman (Jangan Dibuka):* ${report.urlInspection.displayUrl}`
    );
    lines.push('');
  }

  const warningFlags = report.flags.filter((f) => f.severity !== 'INFO').slice(0, 3);
  if (warningFlags.length > 0) {
    lines.push(isEn ? '*Observed Warning Signs:*' : '*Tanda yang Perlu Diwaspadai:*');
    for (const flag of warningFlags) {
      lines.push(`- ${flag.label}`);
    }
    lines.push('');
  }

  lines.push(isEn ? '*Safe Next Steps:*' : '*Langkah Aman:*');
  report.safeNextSteps.slice(0, 3).forEach((step, idx) => {
    lines.push(`${idx + 1}. ${step}`);
  });

  lines.push('');
  lines.push(
    isEn
      ? '_Note: Offline indicator-based check, not an absolute guarantee._'
      : '_Catatan: Pemeriksaan indikator offline, bukan jaminan keamanan mutlak._'
  );
  lines.push(
    isEn
      ? 'Checked offline with JunTech.AI — Think Before You Click.'
      : 'Diperiksa offline dengan JunTech.AI — Think Before You Click.'
  );

  return lines.join('\n');
}
