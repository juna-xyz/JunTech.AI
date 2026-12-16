import React from 'react';
import { AnalyzerInputMode, RiskLevel, SampleMessage } from '../../../types';
import { Card } from '../../ui/Card';
import { useSettings } from '../../../context/SettingsContext';
import { Sparkles, Link2 } from 'lucide-react';

interface AnalyzerSamplePickerProps {
  inputMode: AnalyzerInputMode;
  sampleList: SampleMessage[];
  onSelectSample: (value: string) => void;
}

const URL_SAMPLES: Array<{ url: string; hint: RiskLevel; labelId: string; labelEn: string }> = [
  {
    url: 'http://bca-klik-verifikasi.xyz/login',
    hint: 'HIGH',
    labelId: 'Domain Tiruan Bank (.xyz)',
    labelEn: 'Bank Lookalike (.xyz)',
  },
  {
    url: 'https://bit.ly/klaim-bansos-2026',
    hint: 'MEDIUM',
    labelId: 'Pemendek Tautan (Shortener)',
    labelEn: 'URL Shortener',
  },
  {
    url: 'https://www.bca.co.id',
    hint: 'LOW',
    labelId: 'Domain Resmi BCA',
    labelEn: 'Official BCA Domain',
  },
];

export const AnalyzerSamplePicker: React.FC<AnalyzerSamplePickerProps> = ({
  inputMode,
  sampleList,
  onSelectSample,
}) => {
  const { t, language } = useSettings();

  return (
    <Card className="space-y-3">
      <div className="flex items-center justify-between text-xs">
        <span className="font-bold text-ink">
          {inputMode === 'url' ? t('urlSampleTitle') : t('loadSampleTitle')}
        </span>
        <span className="text-[11px] text-accent font-semibold">
          {inputMode === 'url' ? URL_SAMPLES.length : sampleList.length} {t('casesAvailable')}
        </span>
      </div>

      {inputMode === 'text' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
          {sampleList.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => onSelectSample(sample.fullText)}
              className="text-left p-2.5 rounded-control bg-surface-muted hover:bg-surface-elevated border border-hairline hover:border-brand-border transition-colors cursor-pointer focus-ring flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <span className="text-xs font-semibold text-ink block truncate">
                  <Sparkles className="w-3 h-3 inline mr-1.5 text-brand" aria-hidden="true" />
                  {sample.title}
                </span>
                <span className="text-[11px] text-ink-muted block truncate">{sample.tacticTag}</span>
              </div>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-badge border shrink-0 ${
                  sample.riskHint === 'LOW'
                    ? 'bg-risk-low-soft text-risk-low-ink border-risk-low-border'
                    : 'bg-risk-high-soft text-risk-high-ink border-risk-high-border'
                }`}
              >
                {sample.riskHint}
              </span>
            </button>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {URL_SAMPLES.map((item) => (
            <button
              key={item.url}
              type="button"
              onClick={() => onSelectSample(item.url)}
              className="w-full text-left p-2.5 rounded-control bg-surface-muted hover:bg-surface-elevated border border-hairline hover:border-brand-border transition-colors cursor-pointer focus-ring flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <span className="text-xs font-semibold text-ink block truncate">
                  <Link2 className="w-3 h-3 inline mr-1.5 text-brand" aria-hidden="true" />
                  {language === 'en' ? item.labelEn : item.labelId}
                </span>
                <span className="text-[11px] font-mono text-ink-muted block truncate">
                  {item.url}
                </span>
              </div>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-badge border shrink-0 ${
                  item.hint === 'LOW'
                    ? 'bg-risk-low-soft text-risk-low-ink border-risk-low-border'
                    : item.hint === 'MEDIUM'
                      ? 'bg-risk-medium-soft text-risk-medium-ink border-risk-medium-border'
                      : 'bg-risk-high-soft text-risk-high-ink border-risk-high-border'
                }`}
              >
                {item.hint}
              </span>
            </button>
          ))}
        </div>
      )}
    </Card>
  );
};
