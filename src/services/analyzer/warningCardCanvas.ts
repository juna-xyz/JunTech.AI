import type { AnalysisReport } from '../../types/index.ts';

interface CardPalette {
  canvas: string;
  surface: string;
  surfaceMuted: string;
  hairline: string;
  ink: string;
  inkMuted: string;
  brand: string;
  accent: string;
  riskColor: string;
  riskSoft: string;
  safeColor: string;
}

const DARK_PALETTE = {
  canvas: '#0B0F17',
  surface: '#131A26',
  surfaceMuted: '#0F1520',
  hairline: 'rgba(255, 255, 255, 0.12)',
  ink: '#F8FAFC',
  inkMuted: '#9CA3AF',
  brand: '#3B82F6',
  accent: '#93C5FD',
  riskHigh: '#FB7185',
  riskMedium: '#FBBF24',
  riskLow: '#34D399',
  riskHighSoft: 'rgba(251, 113, 133, 0.16)',
  riskMediumSoft: 'rgba(251, 191, 36, 0.16)',
  riskLowSoft: 'rgba(52, 211, 153, 0.16)',
};

const LIGHT_PALETTE = {
  canvas: '#F7F8FA',
  surface: '#FFFFFF',
  surfaceMuted: '#F8FAFC',
  hairline: '#CBD5E1',
  ink: '#0F172A',
  inkMuted: '#475569',
  brand: '#1D4ED8',
  accent: '#1D4ED8',
  riskHigh: '#BE123C',
  riskMedium: '#D97706',
  riskLow: '#059669',
  riskHighSoft: '#FFE4E6',
  riskMediumSoft: '#FEF3C7',
  riskLowSoft: '#ECFDF5',
};

function resolvePalette(report: AnalysisReport, theme: 'light' | 'dark'): CardPalette {
  const base = theme === 'dark' ? DARK_PALETTE : LIGHT_PALETTE;
  const riskColor =
    report.riskLevel === 'HIGH'
      ? base.riskHigh
      : report.riskLevel === 'MEDIUM'
        ? base.riskMedium
        : base.riskLow;
  const riskSoft =
    report.riskLevel === 'HIGH'
      ? base.riskHighSoft
      : report.riskLevel === 'MEDIUM'
        ? base.riskMediumSoft
        : base.riskLowSoft;

  return {
    canvas: base.canvas,
    surface: base.surface,
    surfaceMuted: base.surfaceMuted,
    hairline: base.hairline,
    ink: base.ink,
    inkMuted: base.inkMuted,
    brand: base.brand,
    accent: base.accent,
    riskColor,
    riskSoft,
    safeColor: base.riskLow,
  };
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
): void {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function drawTextBlock(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  x: number,
  startY: number,
  lineHeight: number
): number {
  let y = startY;
  for (const line of lines) {
    ctx.fillText(line, x, y);
    y += lineHeight;
  }
  return y;
}

export async function generateWarningCardPng(
  report: AnalysisReport,
  theme: 'light' | 'dark'
): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1080;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context is unavailable.');
  }

  const p = resolvePalette(report, theme);
  const isEn = report.language === 'en';
  const fontStack = 'Inter, "Plus Jakarta Sans", system-ui, sans-serif';

  // Background & main editorial frame
  ctx.fillStyle = p.canvas;
  ctx.fillRect(0, 0, 1080, 1080);

  drawRoundedRect(ctx, 56, 56, 968, 968, 28);
  ctx.fillStyle = p.surface;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = p.hairline;
  ctx.stroke();

  // Top brand header
  ctx.fillStyle = p.brand;
  ctx.font = `800 32px ${fontStack}`;
  ctx.fillText('JunTech.AI', 104, 130);

  ctx.fillStyle = p.inkMuted;
  ctx.font = `600 22px ${fontStack}`;
  ctx.fillText('Think Before You Click.', 104, 166);

  // Risk badge pill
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

  ctx.font = `800 24px ${fontStack}`;
  const badgeW = Math.max(220, ctx.measureText(riskLabel).width + 56);
  drawRoundedRect(ctx, 976 - badgeW, 100, badgeW, 56, 12);
  ctx.fillStyle = p.riskSoft;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = p.riskColor;
  ctx.stroke();

  ctx.fillStyle = p.riskColor;
  ctx.fillText(riskLabel, 976 - badgeW + 28, 137);

  // Divider
  ctx.fillStyle = p.hairline;
  ctx.fillRect(104, 200, 872, 2);

  // Summary Headline
  ctx.fillStyle = p.ink;
  ctx.font = `800 38px ${fontStack}`;
  const titleLines = wrapLines(ctx, report.summaryHeading, 872, 2);
  let cursorY = drawTextBlock(ctx, titleLines, 104, 266, 48) + 22;

  // Box 1: Observed Red Flags
  const indicators =
    report.detectedIndicators.length > 0
      ? report.detectedIndicators.slice(0, 3).map((ind) => ind.label)
      : [
          isEn
            ? 'No common threat rules triggered locally'
            : 'Tidak ditemukan pola ancaman umum',
        ];

  drawRoundedRect(ctx, 104, cursorY, 872, 260, 18);
  ctx.fillStyle = p.surfaceMuted;
  ctx.fill();
  ctx.strokeStyle = p.hairline;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = p.accent;
  ctx.font = `700 20px ${fontStack}`;
  ctx.fillText(
    isEn ? 'OBSERVED RISK INDICATORS (REDACTED)' : 'INDIKATOR TERAMATI (TANPA DATA PRIBADI)',
    136,
    cursorY + 46
  );

  let indY = cursorY + 94;
  ctx.font = `600 25px ${fontStack}`;
  for (const label of indicators) {
    ctx.fillStyle = p.riskColor;
    ctx.beginPath();
    ctx.arc(146, indY - 8, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = p.ink;
    const itemLines = wrapLines(ctx, label, 800, 1);
    ctx.fillText(itemLines[0] || label, 168, indY);
    indY += 54;
  }

  cursorY += 292;

  // Box 2: Safe Actions
  drawRoundedRect(ctx, 104, cursorY, 872, 244, 18);
  ctx.fillStyle = p.surfaceMuted;
  ctx.fill();
  ctx.strokeStyle = p.hairline;
  ctx.stroke();

  ctx.fillStyle = p.safeColor;
  ctx.font = `700 20px ${fontStack}`;
  ctx.fillText(
    isEn ? 'RECOMMENDED SAFE ACTIONS' : 'LANGKAH AMAN YANG DISARANKAN',
    136,
    cursorY + 46
  );

  let stepY = cursorY + 92;
  ctx.font = `500 23px ${fontStack}`;
  for (const [idx, step] of report.safeNextSteps.slice(0, 2).entries()) {
    ctx.fillStyle = p.ink;
    const lines = wrapLines(ctx, `${idx + 1}. ${step}`, 804, 2);
    stepY = drawTextBlock(ctx, lines, 136, stepY, 32) + 14;
  }

  // Footer Disclaimer
  ctx.fillStyle = p.hairline;
  ctx.fillRect(104, 922, 872, 2);

  ctx.fillStyle = p.inkMuted;
  ctx.font = `500 18px ${fontStack}`;
  const noteLines = wrapLines(ctx, report.detectionBoundaryNote, 872, 2);
  drawTextBlock(ctx, noteLines, 104, 958, 25);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Failed to encode PNG warning card.'));
        }
      },
      'image/png',
      1
    );
  });
}

export async function downloadWarningCardPng(
  report: AnalysisReport,
  theme: 'light' | 'dark'
): Promise<void> {
  const blob = await generateWarningCardPng(report, theme);
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = `juntech-warning-${report.riskLevel.toLowerCase()}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}
