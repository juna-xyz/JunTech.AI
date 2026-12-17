import React from 'react';
import type { QrisSamplePreset } from '../../../types';
import { QRIS_SAMPLE_PRESETS } from '../../../services/qris/qrisSamples';
import { useSettings } from '../../../context/SettingsContext';
import { Sparkles } from 'lucide-react';

interface QrisDemoPresetsProps {
  onSelect: (preset: QrisSamplePreset) => void;
}

export const QrisDemoPresets: React.FC<QrisDemoPresetsProps> = ({ onSelect }) => {
  const { t, language } = useSettings();

  return (
    <div className="pt-4 border-t border-hairline space-y-2.5">
      <div className="flex items-center gap-1.5 text-xs font-bold text-ink">
        <Sparkles className="w-3.5 h-3.5 text-brand" aria-hidden="true" />
        <span>{t('qrisSamplesTitle')}</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {QRIS_SAMPLE_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => onSelect(preset)}
            className="p-2.5 rounded-control border border-hairline bg-surface-muted hover:border-brand hover:bg-surface-elevated text-left transition-colors cursor-pointer focus-ring space-y-1"
          >
            <span
              className={`inline-block text-[10px] font-bold px-1.5 py-0.5 rounded-badge border ${
                preset.riskHint === 'HIGH'
                  ? 'bg-risk-high-soft text-risk-high-ink border-risk-high-border'
                  : preset.riskHint === 'MEDIUM'
                    ? 'bg-risk-medium-soft text-risk-medium-ink border-risk-medium-border'
                    : 'bg-risk-low-soft text-risk-low-ink border-risk-low-border'
              }`}
            >
              {language === 'en' ? preset.badgeEn : preset.badgeId}
            </span>
            <p className="text-xs font-semibold text-ink leading-snug">
              {language === 'en' ? preset.titleEn : preset.titleId}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
};
