import React from 'react';
import { RiskLevel } from '../../types';
import { useSettings } from '../../context/SettingsContext';

interface RiskRadarGaugeProps {
  riskLevel: RiskLevel;
  className?: string;
}

export const RiskRadarGauge: React.FC<RiskRadarGaugeProps> = ({ riskLevel, className = '' }) => {
  const { t } = useSettings();

  const needleAngle = riskLevel === 'HIGH' ? 56 : riskLevel === 'MEDIUM' ? 0 : -56;
  const activeColor =
    riskLevel === 'HIGH'
      ? 'var(--color-risk-high)'
      : riskLevel === 'MEDIUM'
        ? 'var(--color-risk-medium)'
        : 'var(--color-risk-low)';

  const activeLabel =
    riskLevel === 'HIGH'
      ? t('riskGaugeHigh')
      : riskLevel === 'MEDIUM'
        ? t('riskGaugeMedium')
        : t('riskGaugeLow');

  return (
    <div
      className={`flex flex-col items-center justify-center ${className}`}
      role="img"
      aria-label={`${t('evidenceStatusTitle')}: ${activeLabel}`}
    >
      <svg viewBox="0 0 240 138" className="w-44 sm:w-48 h-auto overflow-visible">
        {/* Track Background */}
        <path
          d="M 24 114 A 96 96 0 0 1 216 114"
          fill="none"
          stroke="var(--color-hairline)"
          strokeWidth="12"
          strokeLinecap="round"
        />

        {/* Zone 1: Low Risk (-90 to -30 deg from top) */}
        <path
          d="M 24 114 A 96 96 0 0 1 72 30.8"
          fill="none"
          stroke="var(--color-risk-low)"
          strokeOpacity={riskLevel === 'LOW' ? 1 : 0.28}
          strokeWidth="12"
          strokeLinecap="round"
        />

        {/* Zone 2: Medium Risk (-30 to +30 deg from top) */}
        <path
          d="M 81 26.2 A 96 96 0 0 1 159 26.2"
          fill="none"
          stroke="var(--color-risk-medium)"
          strokeOpacity={riskLevel === 'MEDIUM' ? 1 : 0.28}
          strokeWidth="12"
          strokeLinecap="round"
        />

        {/* Zone 3: High Risk (+30 to +90 deg from top) */}
        <path
          d="M 168 30.8 A 96 96 0 0 1 216 114"
          fill="none"
          stroke="var(--color-risk-high)"
          strokeOpacity={riskLevel === 'HIGH' ? 1 : 0.28}
          strokeWidth="12"
          strokeLinecap="round"
        />

        {/* Inner Dashed Telemetry Ring */}
        <path
          d="M 48 114 A 72 72 0 0 1 192 114"
          fill="none"
          stroke="var(--color-hairline-strong)"
          strokeWidth="1.5"
          strokeDasharray="3 5"
        />

        {/* Qualitative Labels */}
        <text
          x="26"
          y="133"
          textAnchor="middle"
          fill="var(--color-risk-low-ink)"
          fontSize="10"
          fontWeight="700"
        >
          {t('riskGaugeLow')}
        </text>
        <text
          x="120"
          y="12"
          textAnchor="middle"
          fill="var(--color-risk-medium-ink)"
          fontSize="10"
          fontWeight="700"
        >
          {t('riskGaugeMedium')}
        </text>
        <text
          x="214"
          y="133"
          textAnchor="middle"
          fill="var(--color-risk-high-ink)"
          fontSize="10"
          fontWeight="700"
        >
          {t('riskGaugeHigh')}
        </text>

        {/* Rotating Needle (GPU transform via CSS transition) */}
        <g
          style={{
            transform: `rotate(${needleAngle}deg)`,
            transformOrigin: '120px 114px',
            transition: 'transform 450ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <line
            x1="120"
            y1="114"
            x2="120"
            y2="34"
            stroke={activeColor}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <circle cx="120" cy="34" r="4.5" fill="var(--color-brand)" stroke="var(--color-surface)" strokeWidth="1.5" />
        </g>

        {/* Pivot Hub */}
        <circle cx="120" cy="114" r="11" fill="var(--color-surface-elevated)" stroke="var(--color-hairline-strong)" strokeWidth="2" />
        <circle cx="120" cy="114" r="4.5" fill={activeColor} />
      </svg>
    </div>
  );
};
