import React from 'react';
import type { QrisSamplePreset } from '../../../types';
import { QRIS_SAMPLE_PRESETS } from '../../../services/qris/qrisSamples';
import { useSettings } from '../../../context/SettingsContext';
import { Card } from '../../ui/Card';

interface QrisDemoPresetsProps {
  onSelect: (preset: QrisSamplePreset) => void;
}

export const QrisDemoPresets: React.FC<QrisDemoPresetsProps> = ({ onSelect }) => {
  const { t, language } = useSettings();

  return (
    <Card className="space-y-2">
      <h2 className="text-sm font-semibold text-ink">{t('qrisSamplesTitle')}</h2>
      <ul className="divide-y divide-hairline">
        {QRIS_SAMPLE_PRESETS.map((preset) => (
          <li key={preset.id}>
            <button
              type="button"
              onClick={() => onSelect(preset)}
              className="min-h-11 w-full rounded-badge px-1 py-2 text-left text-sm text-ink hover:text-accent transition-colors cursor-pointer focus-ring"
            >
              {language === 'en' ? preset.titleEn : preset.titleId}
            </button>
          </li>
        ))}
      </ul>
    </Card>
  );
};
