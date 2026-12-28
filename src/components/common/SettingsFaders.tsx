import React from 'react';
import { useSettings } from '../../context/SettingsContext';

/** A tiny mixer that shows the real settings, with each knob on the same side as in the panel. */
export const SettingsFaders: React.FC = () => {
  const { language, theme, reducedMotion } = useSettings();
  const faders = { language: language === 'en', theme: theme === 'dark', motion: !reducedMotion };

  return (
    <svg viewBox="0 0 24 24" fill="none" className="size-6 shrink-0" aria-hidden="true">
      {Object.entries(faders).map(([name, isRight], index) => (
        <g key={name} transform={`translate(0 ${4 + index * 8})`}>
          <path d="M3 0h18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.55" />
          <circle cx="5.5" r="3.25" className="fader-knob" data-right={isRight} />
        </g>
      ))}
    </svg>
  );
};
