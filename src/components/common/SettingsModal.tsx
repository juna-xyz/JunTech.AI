import React, { useEffect, useRef, useState } from 'react';
import { Check, Trash2, X } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { useBackdropClose } from '../../hooks/useBackdropClose';
import { clearExplanationCache } from '../../services/analyzer/geminiClient';
import { Button } from '../ui/Button';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface SettingOption {
  label: string;
  active: boolean;
  select: () => void;
}

interface SettingChoiceProps {
  label: string;
  description?: string;
  options: [SettingOption, SettingOption];
}

const SettingChoice = ({ label, description, options }: SettingChoiceProps) => (
  <fieldset>
    <legend className="mb-2 text-sm font-semibold text-ink">{label}</legend>
    {description && <p className="mb-2 text-sm leading-relaxed text-ink-muted">{description}</p>}
    <div className="relative grid grid-cols-2 gap-1 rounded-control border border-hairline bg-surface-muted p-1">
      <span aria-hidden="true" data-right={options[1].active} className="setting-thumb rounded-[7px] border border-accent-border bg-accent-soft" />
      {options.map((option) => (
        <button
          key={option.label}
          type="button"
          onClick={option.select}
          aria-pressed={option.active}
          className="relative min-h-11 rounded-[7px] px-2.5 text-sm font-medium text-ink-muted transition-colors duration-150 hover:text-ink aria-pressed:font-semibold aria-pressed:text-accent"
        >
          {option.label}
        </button>
      ))}
    </div>
  </fieldset>
);

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const {
    language,
    setLanguage,
    theme,
    setTheme,
    reducedMotion,
    setReducedMotion,
    historyEnabled,
    setHistoryEnabled,
    t,
  } = useSettings();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const backdropProps = useBackdropClose(onClose);
  const [cacheCleared, setCacheCleared] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen) {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.close();
      setCacheCleared(false);
    }
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      {...backdropProps}
      aria-labelledby="settings-dialog-title"
      className="settings-dialog settings-dropdown w-[calc(100%-1.5rem)] max-w-md overflow-y-auto rounded-card border border-hairline-strong bg-surface p-0 text-ink shadow-popover"
    >
      <div className="space-y-5 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3 border-b border-hairline pb-3">
          <h2 id="settings-dialog-title" className="text-xl font-bold tracking-tight">
            {t('settingsTitle')}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="grid size-11 shrink-0 place-items-center rounded-control text-ink-muted hover:bg-surface-elevated hover:text-ink"
            aria-label={t('close')}
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <SettingChoice
          label={t('languageLabel')}
          options={[
            { label: 'Bahasa Indonesia', active: language === 'id', select: () => setLanguage('id') },
            { label: 'English', active: language === 'en', select: () => setLanguage('en') },
          ]}
        />

        <SettingChoice
          label={t('themeLabel')}
          options={[
            { label: t('themeLight'), active: theme === 'light', select: () => setTheme('light') },
            { label: t('themeDark'), active: theme === 'dark', select: () => setTheme('dark') },
          ]}
        />

        <SettingChoice
          label={t('motionLabel')}
          options={[
            { label: t('motionReduced'), active: reducedMotion, select: () => setReducedMotion(true) },
            { label: t('motionNormal'), active: !reducedMotion, select: () => setReducedMotion(false) },
          ]}
        />

        <SettingChoice
          label={t('historyToggleLabel')}
          description={t('historyToggleDesc')}
          options={[
            { label: t('historyOff'), active: !historyEnabled, select: () => setHistoryEnabled(false) },
            { label: t('historyOn'), active: historyEnabled, select: () => setHistoryEnabled(true) },
          ]}
        />

        <div className="space-y-2 border-t border-hairline pt-4">
          <h3 className="text-sm font-semibold text-ink">{t('cacheSectionLabel')}</h3>
          <Button
            variant="outline"
            onClick={() => {
              clearExplanationCache();
              setCacheCleared(true);
            }}
            className="gap-2"
          >
            <Trash2 className="size-4" aria-hidden="true" />
            {t('clearCacheBtn')}
          </Button>
          <div role="status" className="text-sm text-risk-low-ink">
            {cacheCleared && (
              <span className="flex items-start gap-2">
                <Check className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                {t('cacheClearedMsg')}
              </span>
            )}
          </div>
        </div>

        <p className="text-sm text-ink-muted">{t('settingsSavedNote')}</p>
      </div>
    </dialog>
  );
};
