import React from 'react';
import { RiskLevel } from '../../types';
import { ShieldAlert, AlertTriangle, ShieldCheck } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';

export interface BadgeProps {
  variant?: 'brand' | 'accent' | 'neutral' | 'high' | 'medium' | 'low';
  riskLevel?: RiskLevel;
  className?: string;
  children?: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({
  variant,
  riskLevel,
  className = '',
  children,
}) => {
  const { language } = useSettings();

  const activeVariant = riskLevel
    ? riskLevel === 'HIGH'
      ? 'high'
      : riskLevel === 'MEDIUM'
        ? 'medium'
        : 'low'
    : variant || 'neutral';

  const variantStyles = {
    brand: 'bg-brand-soft text-accent border-brand-border',
    accent: 'bg-accent-soft text-accent border-accent-border',
    neutral: 'bg-surface-muted text-ink-muted border-hairline',
    high: 'bg-risk-high-soft text-risk-high-ink border-risk-high-border',
    medium: 'bg-risk-medium-soft text-risk-medium-ink border-risk-medium-border',
    low: 'bg-risk-low-soft text-risk-low-ink border-risk-low-border',
  }[activeVariant];

  const renderIcon = () => {
    if (activeVariant === 'high') return <ShieldAlert className="w-3.5 h-3.5 mr-1.5 shrink-0" aria-hidden="true" />;
    if (activeVariant === 'medium') return <AlertTriangle className="w-3.5 h-3.5 mr-1.5 shrink-0" aria-hidden="true" />;
    if (activeVariant === 'low') return <ShieldCheck className="w-3.5 h-3.5 mr-1.5 shrink-0" aria-hidden="true" />;
    return null;
  };

  const defaultLabel =
    riskLevel === 'HIGH'
      ? language === 'en'
        ? 'HIGH RISK'
        : 'RISIKO TINGGI'
      : riskLevel === 'MEDIUM'
        ? language === 'en'
          ? 'MEDIUM RISK'
          : 'RISIKO SEDANG'
        : language === 'en'
          ? 'LOW RISK'
          : 'RISIKO RENDAH';

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 text-xs font-semibold rounded-badge border ${variantStyles} ${className}`}
    >
      {renderIcon()}
      <span>{children || defaultLabel}</span>
    </span>
  );
};
