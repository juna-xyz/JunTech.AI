import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';
import type { BlueprintKeys } from '../../../types';
import type { TranslationKey } from '../../../i18n/translations';
import { useSettings } from '../../../context/SettingsContext';
import { cleanKey, clearKeys, LIMITS, saveKeys } from '../../../services/blueprint/storage';
import { Button } from '../../ui/Button';
import { buttonPressClass, inputClass, pressClass } from './BlueprintFields';

const FIELDS: Array<{ id: keyof BlueprintKeys; label: TranslationKey; help: TranslationKey }> = [
  { id: 'gemini', label: 'bpKeysGemini', help: 'bpKeysGeminiHelp' },
  { id: 'context7', label: 'bpKeysContext7', help: 'bpKeysContext7Help' },
];

interface BlueprintKeysDialogProps {
  isOpen: boolean;
  keys: BlueprintKeys;
  onChange: (keys: BlueprintKeys) => void;
  onClose: () => void;
}

export const BlueprintKeysDialog: React.FC<BlueprintKeysDialogProps> = ({ isOpen, keys, onChange, onClose }) => {
  const { t } = useSettings();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [values, setValues] = useState(keys);
  const [message, setMessage] = useState<TranslationKey | null>(null);

  // The native dialog traps focus, closes on Esc, and returns focus to the opener.
  // Saving a key can remove the opener, so focus then goes to the closest button that is left.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) {
      dialog.close();
      for (const id of ['bp-ai-fill', 'bp-keys-button']) {
        const focused = document.activeElement;
        if (focused && focused !== document.body && !dialog.contains(focused)) break;
        document.getElementById(id)?.focus();
      }
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    setValues(keys);
    setMessage(null);
    // Depends on isOpen only: saving updates `keys` and must not clear the confirmation
  }, [isOpen]);

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    const next = { gemini: cleanKey(values.gemini), context7: cleanKey(values.context7) };
    setValues(next);
    onChange(next);
    setMessage(saveKeys(next) ? 'bpKeysSaved' : 'bpKeysSaveFailed');
  };

  const handleClear = () => {
    const empty = clearKeys();
    setValues(empty);
    onChange(empty);
    setMessage('bpKeysCleared');
  };

  return (
    <dialog
      ref={dialogRef}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      aria-labelledby="bp-keys-title"
      className="settings-dialog w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-card bg-surface p-0 text-ink shadow-popover open:animate-cg-modal-in"
    >
      <form onSubmit={handleSave} autoComplete="off" className="space-y-5 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3 border-b border-hairline pb-3">
          <h2 id="bp-keys-title" className="text-xl font-bold tracking-tight">
            {t('bpKeysTitle')}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('close')}
            className={`grid size-11 shrink-0 place-items-center rounded-control text-ink-muted ${pressClass}`}
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <p className="text-sm leading-relaxed text-ink-muted">{t('bpKeysDesc')}</p>
        <p className="flex gap-2.5 rounded-control border border-risk-medium-border bg-risk-medium-soft px-3.5 py-3 text-sm leading-relaxed text-risk-medium-ink">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {t('bpKeysWarning')}
        </p>

        {FIELDS.map(({ id, label, help }) => (
          <div key={id} className="space-y-1.5">
            <label htmlFor={`bp-key-${id}`} className="block text-sm font-semibold">
              {t(label)}
            </label>
            <input
              id={`bp-key-${id}`}
              type="password"
              autoComplete="off"
              spellCheck={false}
              value={values[id]}
              maxLength={LIMITS.key}
              aria-describedby={`bp-key-${id}-help`}
              onChange={(event) => {
                setValues({ ...values, [id]: event.target.value });
                setMessage(null);
              }}
              className={`${inputClass} font-mono`}
            />
            <p id={`bp-key-${id}-help`} className="text-sm text-ink-muted">
              {t(help)}
            </p>
          </div>
        ))}

        <p className="text-sm leading-relaxed text-ink-muted">{t('bpKeysRoute')}</p>
        <p
          role="status"
          className={`text-sm empty:hidden ${message === 'bpKeysSaveFailed' ? 'text-risk-high-ink' : 'text-risk-low-ink'}`}
        >
          {message ? t(message) : ''}
        </p>

        <div className="flex flex-wrap gap-3 border-t border-hairline pt-5">
          <Button type="submit" className={`flex-auto whitespace-nowrap ${buttonPressClass}`}>
            {t('bpKeysSave')}
          </Button>
          <Button variant="outline" onClick={handleClear} className={`flex-auto gap-2 whitespace-nowrap ${buttonPressClass}`}>
            <Trash2 className="size-4 shrink-0" aria-hidden="true" />
            {t('bpKeysClear')}
          </Button>
        </div>
      </form>
    </dialog>
  );
};
