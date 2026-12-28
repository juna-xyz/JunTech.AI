import React from 'react';
import { Check, Plus } from 'lucide-react';
import type { BlueprintKeys, BlueprintState } from '../../../types';
import type { BlueprintPatch } from '../../../hooks/useBlueprintDraft';
import { useSettings } from '../../../context/SettingsContext';
import { isLookInstalled, LOOK_RECIPES, toggleLook } from '../../../services/blueprint/catalog';
import { LIMITS } from '../../../services/blueprint/storage';
import { Button } from '../../ui/Button';
import { Card } from '../../ui/Card';
import { BlueprintAdvanced } from './BlueprintAdvanced';
import { BlueprintAutoFill } from './BlueprintAutoFill';
import { ListField, TextField } from './BlueprintFields';

interface QuestionProps {
  number: number;
  children: React.ReactNode;
}

const Question: React.FC<QuestionProps> = ({ number, children }) => (
  <li className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-2">
    <span className="font-display text-xl font-extrabold leading-tight tabular-nums text-accent" aria-hidden="true">
      {number}
    </span>
    <div className="min-w-0 space-y-3">{children}</div>
  </li>
);

interface BlueprintEditorProps {
  draft: BlueprintState;
  keys: BlueprintKeys;
  onUpdate: (patch: BlueprintPatch) => void;
  onOpenKeys: () => void;
  onShowResult: () => void;
}

export const BlueprintEditor: React.FC<BlueprintEditorProps> = ({ draft, keys, onUpdate, onOpenKeys, onShowResult }) => {
  const { t } = useSettings();

  return (
    <Card padding="none" className="divide-y divide-hairline-strong overflow-hidden">
      <div id="bp-part-idea" className="space-y-4 p-5 sm:p-6">
        <TextField
          label={t('bpStartInput')}
          value={draft.idea}
          onChange={(idea) => onUpdate({ idea })}
          maxLength={LIMITS.idea}
          rows={4}
          placeholder={t('bpIdeaPlaceholder')}
          required
          showCount
        />
        <BlueprintAutoFill draft={draft} userKey={keys.gemini} onUpdate={onUpdate} onOpenKeys={onOpenKeys} />
      </div>

      <section aria-labelledby="bp-questions-heading" className="space-y-6 p-5 sm:p-6">
        <div className="space-y-1">
          <h2 id="bp-questions-heading" className="text-lg font-bold tracking-tight text-ink">
            {t('bpQuestionsHeading')}
          </h2>
          <p className="text-sm leading-relaxed text-ink-muted">{t('bpQuestionsHelp')}</p>
        </div>
        <ol className="space-y-7">
          <Question number={1}>
            <TextField
              label={t('bpQ1')}
              value={draft.users}
              onChange={(users) => onUpdate({ users })}
              maxLength={LIMITS.longText}
              rows={2}
              placeholder={t('bpUsersPlaceholder')}
            />
          </Question>
          <Question number={2}>
            <ListField label={t('bpQ2')} items={draft.features} onChange={(features) => onUpdate({ features })} rows={4} />
          </Question>
          <Question number={3}>
            <TextField
              label={t('bpQ3')}
              value={draft.lookAndFeel}
              onChange={(lookAndFeel) => onUpdate({ lookAndFeel })}
              maxLength={LIMITS.longText}
              rows={2}
              placeholder={t('bpLookPlaceholder')}
            />
            <div role="group" aria-label={t('bpLookShortcuts')} className="flex flex-wrap gap-2">
              {LOOK_RECIPES.map((recipe) => {
                const isInstalled = isLookInstalled(draft, recipe);
                const Icon = isInstalled ? Check : Plus;
                return (
                  <button
                    key={recipe.id}
                    type="button"
                    aria-pressed={isInstalled}
                    onClick={() => onUpdate((current) => toggleLook(current, recipe) ?? {})}
                    className="pressable inline-flex min-h-11 items-center gap-1.5 rounded-full border border-hairline-strong px-3.5 text-sm font-medium text-ink-secondary hover:border-control-line hover:text-ink aria-pressed:border-brand-border aria-pressed:bg-brand-soft aria-pressed:text-accent"
                  >
                    <Icon className="size-3.5 shrink-0" aria-hidden="true" />
                    {recipe.name}
                  </button>
                );
              })}
            </div>
          </Question>
        </ol>
      </section>

      <BlueprintAdvanced draft={draft} keys={keys} onUpdate={onUpdate} />

      <div className="p-5 lg:hidden">
        <Button onClick={onShowResult} className="w-full">
          {t('bpSeeResult')}
        </Button>
      </div>
    </Card>
  );
};
