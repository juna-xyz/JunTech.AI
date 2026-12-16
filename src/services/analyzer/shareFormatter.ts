import type { AnalysisReport } from '../../types/index.ts';

/**
 * Formats an anonymized, family-friendly WhatsApp warning summary
 * without echoing raw user-submitted text, personal names, or phone numbers.
 */
export function formatWhatsAppWarning(report: AnalysisReport): string {
  const isEn = report.language === 'en';
  const riskLabel =
    report.riskLevel === 'HIGH'
      ? isEn
        ? 'HIGH RISK'
        : 'RISIKO TINGGI'
      : report.riskLevel === 'MEDIUM'
        ? isEn
          ? 'MEDIUM RISK'
          : 'RISIKO SEDANG'
        : isEn
          ? 'LOW RISK'
          : 'RISIKO RENDAH';

  const header = isEn
    ? `*JunTech.AI Security Check — ${riskLabel}*`
    : `*Peringatan Cek Pesan JunTech.AI — ${riskLabel}*`;

  const indicators = report.detectedIndicators
    .slice(0, 3)
    .map((ind) => `- ${ind.label}`);

  const indicatorBlock =
    indicators.length > 0
      ? [
          isEn ? '*Observed Warning Cues:*' : '*Tanda yang Perlu Diwaspadai:*',
          ...indicators,
        ]
      : [
          isEn
            ? 'No common phishing/scam indicators found by local rules, though context still matters.'
            : 'Tidak ditemukan indikator penipuan umum, namun tetap cek konteks pengirim.',
        ];

  const stepsBlock = [
    isEn ? '*Safe Next Steps:*' : '*Langkah Aman yang Disarankan:*',
    ...report.safeNextSteps.slice(0, 3).map((step, i) => `${i + 1}. ${step}`),
  ];

  const disclaimer = isEn
    ? '_Note: Indicator-based risk estimate, not a 100% guarantee._'
    : '_Catatan: Estimasi risiko berbasis indikator, bukan jaminan mutlak._';

  const footer = isEn
    ? 'Checked with JunTech.AI — Think Before You Click.'
    : 'Diperiksa dengan JunTech.AI — Think Before You Click.';

  return [
    header,
    report.summaryHeading,
    '',
    ...indicatorBlock,
    '',
    ...stepsBlock,
    '',
    disclaimer,
    footer,
  ].join('\n');
}
