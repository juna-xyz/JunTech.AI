import React, { useId, useRef, useState } from 'react';
import { History, Trash2 } from 'lucide-react';
import type { BlueprintState } from '../../../types';
import { useSettings } from '../../../context/SettingsContext';
import { deleteFromHistory, loadHistory } from '../../../services/blueprint/storage';
import { Button } from '../../ui/Button';
import { pressClass } from './BlueprintFields';

interface BlueprintRecentProps {
  /** The open project is left out: it is already on screen, and saving would bring it back after a delete. */
  currentId?: string;
  onOpen: (project: BlueprintState) => void;
}

export const BlueprintRecent: React.FC<BlueprintRecentProps> = ({ currentId, onOpen }) => {
  const { t, language } = useSettings();
  const panelId = useId();
  const triggerRef = useRef<HTMLDivElement>(null);
  // null means closed. The list is read from storage each time it opens.
  const [items, setItems] = useState<BlueprintState[] | null>(null);

  const formatDate = (value: string) => {
    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? ''
      : date.toLocaleString(language === 'id' ? 'id-ID' : 'en-US', { dateStyle: 'medium', timeStyle: 'short' });
  };

  const showOthers = (projects: BlueprintState[]) =>
    setItems(projects.filter((project) => project.id !== currentId));
  const focusTrigger = () => triggerRef.current?.querySelector('button')?.focus();

  const close = () => {
    setItems(null);
    focusTrigger();
  };

  return (
    <div
      ref={triggerRef}
      // On phones the list spans the toolbar instead of hanging off this button.
      className="sm:relative"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && items) close();
      }}
      onBlur={(event) => {
        // relatedTarget is null when a deleted row unmounts, so that case keeps the list open
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setItems(null);
      }}
    >
      <Button
        variant="outline"
        aria-expanded={items !== null}
        aria-controls={panelId}
        onClick={() => (items ? setItems(null) : showOthers(loadHistory()))}
        className="gap-2 max-sm:gap-1.5 max-sm:px-3"
      >
        <History className="size-4 shrink-0" aria-hidden="true" />
        {t('bpRecent')}
      </Button>
      {items && (
        <div
          id={panelId}
          className="absolute inset-x-0 top-full z-30 mt-2 max-h-96 overflow-y-auto rounded-control border border-hairline-strong bg-surface p-1.5 shadow-popover sm:left-auto sm:w-[22rem]"
        >
          {items.length === 0 ? (
            <p className="p-3 text-sm leading-relaxed text-ink-muted">{t('bpRecentEmpty')}</p>
          ) : (
            <ul>
              {items.map((item) => {
                const name = item.projectName.trim() || item.idea.trim() || t('bpUntitled');
                return (
                  <li key={item.id} className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        close();
                        onOpen(item);
                      }}
                      className={`min-h-11 min-w-0 flex-1 rounded-badge px-3 py-2 text-left ${pressClass}`}
                    >
                      <span className="block truncate text-sm font-semibold text-ink">{name}</span>
                      <span className="block text-sm text-ink-muted">{formatDate(item.updatedAt)}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        // The pressed button disappears with its row, so focus moves first
                        focusTrigger();
                        showOthers(deleteFromHistory(item.id));
                      }}
                      aria-label={t('bpRecentDelete').replace('{name}', name.slice(0, 60))}
                      className={`grid size-11 shrink-0 place-items-center rounded-badge text-ink-muted ${pressClass}`}
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};
