import React from 'react';
import type { AnalyzerInputMode, SampleMessage } from '../../../types';
import { Card } from '../../ui/Card';
import { useSettings } from '../../../context/SettingsContext';

interface AnalyzerSamplePickerProps {
  inputMode: AnalyzerInputMode;
  sampleList: SampleMessage[];
  onSelectSample: (value: string) => void;
}

const URL_SAMPLES = [
  {
    url: 'http://bca-klik-verifikasi.xyz/login',
    labelId: 'Domain Tiruan Bank (.xyz)',
    labelEn: 'Bank Lookalike (.xyz)',
  },
  {
    url: 'https://bit.ly/klaim-bansos-2026',
    labelId: 'Pemendek Tautan (Shortener)',
    labelEn: 'URL Shortener',
  },
  {
    url: 'https://www.bca.co.id',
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
  const samples = inputMode === 'url'
    ? URL_SAMPLES.map((sample) => ({
      id: sample.url,
      title: language === 'en' ? sample.labelEn : sample.labelId,
      description: sample.url,
      value: sample.url,
    }))
    : sampleList.map((sample) => ({
      id: sample.id,
      title: sample.title,
      description: sample.tacticTag,
      value: sample.fullText,
    }));

  return (
    <Card className="space-y-2">
      <h2 className="text-sm font-semibold text-ink">
        {inputMode === 'url' ? t('urlSampleTitle') : t('loadSampleTitle')}
      </h2>
      <ul className="divide-y divide-hairline">
        {samples.map((sample) => (
          <li key={sample.id}>
            <button
              type="button"
              onClick={() => onSelectSample(sample.value)}
              className="group min-h-11 w-full rounded-badge px-1 py-2 text-left cursor-pointer focus-ring"
            >
              <span className="block text-sm font-semibold text-ink group-hover:text-accent">{sample.title}</span>
              <span className="block text-xs text-ink-muted break-words">{sample.description}</span>
            </button>
          </li>
        ))}
      </ul>
    </Card>
  );
};
