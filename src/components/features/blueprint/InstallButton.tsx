import React from 'react';
import { Check, Plus } from 'lucide-react';
import { useSettings } from '../../../context/SettingsContext';

interface InstallButtonProps {
  name: string;
  isInstalled: boolean;
  onClick: () => void;
}

export const InstallButton: React.FC<InstallButtonProps> = ({ name, isInstalled, onClick }) => {
  const { t } = useSettings();
  const Icon = isInstalled ? Check : Plus;
  return (
    <button
      type="button"
      aria-pressed={isInstalled}
      onClick={onClick}
      className="pressable inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-full border border-hairline-strong bg-surface px-4 text-sm font-semibold sm:min-w-32 text-ink hover:border-control-line hover:bg-surface-elevated aria-pressed:border-brand-border aria-pressed:bg-brand-soft aria-pressed:text-accent"
    >
      <Icon className="size-4 shrink-0" aria-hidden="true" />
      {t(isInstalled ? 'bpInstalled' : 'bpInstall')}
      <span className="sr-only">{name}</span>
    </button>
  );
};
