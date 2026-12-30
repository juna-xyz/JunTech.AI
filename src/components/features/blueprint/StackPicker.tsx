import React, { useEffect, useId, useState } from 'react';
import { Plus, X } from 'lucide-react';
import type { BlueprintStackEntry } from '../../../types';
import type { TranslationKey } from '../../../i18n/translations';
import { useSettings } from '../../../context/SettingsContext';
import { addToStack } from '../../../services/blueprint/catalog';
import { searchLibraries, type LibraryResult } from '../../../services/blueprint/context7Client';
import { createId } from '../../../services/blueprint/presets';
import { LIMITS } from '../../../services/blueprint/storage';
import { Badge } from '../../ui/Badge';
import { inputClass, pressClass, TextField } from './BlueprintFields';

const DEBOUNCE_MS = 350;
const MIN_SEARCH_LENGTH = 2;
const NAME_LENGTH = 80;

type SearchState = 'idle' | 'loading' | 'ready' | 'limited' | 'keyRejected' | 'failed';

const SEARCH_MESSAGES: Partial<Record<SearchState, TranslationKey>> = {
  loading: 'bpStackSearching',
  limited: 'bpStackLimited',
  keyRejected: 'bpStackKeyRejected',
  failed: 'bpStackFailed',
};

interface StackPickerProps {
  stack: BlueprintStackEntry[];
  userKey: string;
  onChange: (stack: BlueprintStackEntry[]) => void;
}

export const StackPicker: React.FC<StackPickerProps> = ({ stack, userKey, onChange }) => {
  const { t } = useSettings();
  const baseId = useId();
  const [query, setQuery] = useState('');
  const [state, setState] = useState<SearchState>('idle');
  const [results, setResults] = useState<LibraryResult[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [added, setAdded] = useState('');

  const name = query.replace(/\s+/g, ' ').trim();
  const isFull = stack.length >= LIMITS.stack;
  const canSearch = name.length >= MIN_SEARCH_LENGTH;

  useEffect(() => {
    setResults([]);
    setActiveIndex(0);
    if (!canSearch) {
      setState('idle');
      return;
    }
    setState('loading');
    let active = true;
    const timer = setTimeout(() => {
      void searchLibraries(name, userKey).then((outcome) => {
        // A newer query has replaced this one
        if (!active) return;
        setState(outcome.ok ? 'ready' : outcome.reason);
        if (outcome.ok) setResults(outcome.results);
      });
    }, DEBOUNCE_MS);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [name, canSearch, userKey]);

  // The manual entry is always the last option, so a failed search never blocks the user.
  const options: Array<LibraryResult | null> = [...results, null];
  // It also covers one-letter names such as C or R, which are too short to search.
  const showOptions = isOpen && name.length > 0 && !isFull;

  const add = (option: LibraryResult | null) => {
    const entry: BlueprintStackEntry = option
      ? { id: createId(), name: option.title, role: '', libraryId: option.id }
      : { id: createId(), name, role: '' };
    const next = addToStack(stack, entry);
    if (next !== stack) onChange(next);
    setAdded(t(next === stack ? 'bpStackExists' : 'bpStackAdded').replace('{name}', () => entry.name));
    setQuery('');
    setIsOpen(false);
  };

  const edit = (id: string, patch: Partial<BlueprintStackEntry>) =>
    onChange(stack.map((entry) => (entry.id === id ? { ...entry, ...patch } : entry)));

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      setIsOpen(false);
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!showOptions) {
        setIsOpen(true);
        return;
      }
      const step = event.key === 'ArrowDown' ? 1 : -1;
      const next = (activeIndex + step + options.length) % options.length;
      setActiveIndex(next);
      document.getElementById(`${baseId}-option-${next}`)?.scrollIntoView({ block: 'nearest' });
    } else if (event.key === 'Enter' && showOptions) {
      event.preventDefault();
      // While loading, Enter waits instead of adding an unverified name by accident
      if (state !== 'loading') add(options[activeIndex] ?? null);
    }
  };

  const messageKey = isFull
    ? 'bpStackFull'
    : state === 'ready' && results.length === 0
      ? 'bpStackNone'
      : SEARCH_MESSAGES[state];

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <label htmlFor={`${baseId}-input`} className="block text-sm font-semibold text-ink">
          {t('bpStackSearch')}
        </label>
        <div className="relative">
          <input
            id={`${baseId}-input`}
            type="text"
            role="combobox"
            autoComplete="off"
            aria-autocomplete="list"
            aria-expanded={showOptions}
            aria-controls={`${baseId}-list`}
            aria-activedescendant={showOptions ? `${baseId}-option-${activeIndex}` : undefined}
            aria-describedby={`${baseId}-status`}
            value={query}
            maxLength={NAME_LENGTH}
            // Not "disabled": that would drop the keyboard focus right after the last library is added
            readOnly={isFull}
            aria-disabled={isFull}
            placeholder={t('bpStackPlaceholder')}
            onChange={(event) => {
              setQuery(event.target.value);
              setIsOpen(true);
              setAdded('');
            }}
            onFocus={() => setIsOpen(true)}
            onBlur={() => setIsOpen(false)}
            onKeyDown={handleKeyDown}
            className={`${inputClass} aria-disabled:bg-surface-elevated`}
          />
          {showOptions && (
            <ul
              id={`${baseId}-list`}
              role="listbox"
              aria-label={t('bpStackSearch')}
              // Keeps focus in the input so onBlur does not close the list before the click lands
              onMouseDown={(event) => event.preventDefault()}
              className="absolute inset-x-0 top-full z-20 mt-1.5 max-h-72 overflow-y-auto rounded-control border border-hairline-strong bg-surface p-1 shadow-popover"
            >
              {options.map((option, index) => (
                <li
                  key={option?.id ?? 'manual'}
                  id={`${baseId}-option-${index}`}
                  role="option"
                  aria-selected={index === activeIndex}
                  onClick={() => add(option)}
                  onMouseMove={() => setActiveIndex(index)}
                  className="flex min-h-11 cursor-pointer flex-col justify-center rounded-badge px-3 py-2 text-sm aria-selected:bg-surface-elevated"
                >
                  {option ? (
                    <>
                      <span className="break-words font-semibold text-ink">{option.title}</span>
                      <span className="break-all text-ink-muted">{option.id}</span>
                    </>
                  ) : (
                    <span className="flex items-center gap-2 font-medium text-accent">
                      <Plus className="size-4 shrink-0" aria-hidden="true" />
                      <span className="min-w-0 break-words">{t('bpStackAddManual').replace('{name}', name)}</span>
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
        <p id={`${baseId}-status`} role="status" className="text-sm leading-relaxed text-ink-muted">
          {messageKey ? t(messageKey) : added}
        </p>
      </div>

      {stack.length > 0 && (
        <ul className="divide-y divide-hairline border-y border-hairline">
          {stack.map((entry) => (
            <li key={entry.id} className="space-y-3 py-4">
              <div className="flex items-start gap-2">
                <div className="min-w-0 flex-1 space-y-1.5">
                  <p className="break-words text-sm font-semibold text-ink">{entry.name}</p>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={entry.libraryId ? 'low' : 'neutral'}>
                      {t(entry.libraryId ? 'bpVerified' : 'bpManual')}
                    </Badge>
                    {entry.libraryId && (
                      <span className="min-w-0 break-all text-sm text-ink-muted">{entry.libraryId}</span>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onChange(stack.filter((item) => item.id !== entry.id))}
                  aria-label={t('bpStackRemove').replace('{name}', entry.name)}
                  className={`grid size-11 shrink-0 place-items-center rounded-control text-ink-muted ${pressClass}`}
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>
              <div className="grid grid-cols-[4fr_3fr] gap-3">
                <TextField
                  label={t('bpStackRole')}
                  value={entry.role}
                  maxLength={LIMITS.shortText}
                  onChange={(role) => edit(entry.id, { role })}
                />
                <TextField
                  label={t('bpStackVersion')}
                  value={entry.version ?? ''}
                  maxLength={40}
                  placeholder={t('bpStackVersionPlaceholder')}
                  onChange={(version) => edit(entry.id, { version })}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
