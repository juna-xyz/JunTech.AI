import React, { useId, useState } from 'react';
import type { BlueprintState } from '../../../types';
import { useSettings } from '../../../context/SettingsContext';
import { isLookInstalled, LOOK_RECIPES } from '../../../services/blueprint/catalog';
import { createFromExample, createFromIdea, IDEA_EXAMPLES } from '../../../services/blueprint/ideas';
import { createBlueprint } from '../../../services/blueprint/presets';
import { LIMITS } from '../../../services/blueprint/storage';
import { Button } from '../../ui/Button';
import { BlueprintCatalog } from './BlueprintCatalog';

interface BlueprintStartProps {
  headingRef: React.Ref<HTMLHeadingElement>;
  /** The open project, when the visitor came back from the workspace to add something. */
  draft: BlueprintState | null;
  onStart: (project: BlueprintState) => void;
  onInstall: (base: BlueprintState, patch: Partial<BlueprintState>) => void;
  onContinue: () => void;
  onClose: () => void;
}

export const BlueprintStart: React.FC<BlueprintStartProps> = ({ headingRef, draft, onStart, onInstall, onContinue, onClose }) => {
  const { t, language } = useSettings();
  const inputId = useId();
  const [idea, setIdea] = useState('');
  const canStart = idea.trim().length > 0;

  const submit = () => {
    if (canStart) onStart(createFromIdea(idea, language));
  };

  return (
    <div className="space-y-14 sm:space-y-20">
      <div className="mx-auto max-w-3xl pt-8 text-center">
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="text-balance text-4xl font-extrabold tracking-[-0.035em] text-ink outline-none sm:text-6xl"
        >
          {t('bpStartHeading')}
        </h1>
        <p className="mx-auto mt-4 max-w-[58ch] text-pretty text-base leading-relaxed text-ink-secondary sm:text-lg">{t('bpStartDesc')}</p>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
          className="mt-8 rounded-card border border-control-line bg-surface p-2 text-left shadow-card focus-within:border-accent"
        >
          <label htmlFor={inputId} className="sr-only">
            {t('bpStartInput')}
          </label>
          <textarea
            id={inputId}
            rows={3}
            value={idea}
            maxLength={LIMITS.idea}
            placeholder={t('bpStartPlaceholder')}
            onChange={(event) => setIdea(event.target.value)}
            onKeyDown={(event) => {
              // Enter sends, like a chat box. Input methods use Enter to confirm a word, so those are left alone.
              if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;
              event.preventDefault();
              submit();
            }}
            className="block w-full resize-none rounded-control bg-surface px-3 py-2.5 text-lg leading-relaxed text-ink placeholder:text-ink-subtle"
          />
          <div className="flex justify-end pt-1">
            <Button type="submit" size="lg" disabled={!canStart} className="max-sm:w-full">
              {t('bpStartSubmit')}
            </Button>
          </div>
        </form>

        <div role="group" aria-label={t('bpStartExamples')} className="mt-4 flex flex-wrap justify-center gap-2">
          {IDEA_EXAMPLES.map((example) => (
            <button
              key={example.id}
              type="button"
              onClick={() => onStart(createFromExample(example, language))}
              className="pressable min-h-11 rounded-full border border-hairline-strong px-4 text-sm font-medium text-ink-secondary hover:border-control-line hover:bg-surface hover:text-ink"
            >
              {example.content[language].label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => onStart(createBlueprint('blank', language))}
            className="pressable min-h-11 rounded-full px-4 text-sm font-semibold text-accent hover:bg-surface-elevated"
          >
            {t('bpStartBlank')}
          </button>
        </div>
      </div>

      <BlueprintCatalog draft={draft} onStart={(presetId) => onStart(createBlueprint(presetId, language))} onInstall={onInstall} />

      {draft && (
        <aside
          aria-label={t('bpActiveProject')}
          className="sticky bottom-3 z-20 flex flex-wrap items-center justify-between gap-3 rounded-card border border-hairline-strong bg-surface p-3 pl-4 shadow-popover sm:pl-5"
        >
          <p className="min-w-0 flex-1 basis-52">
            <span className="block truncate text-sm font-semibold text-ink">
              {draft.projectName.trim() || draft.idea.trim() || t('bpUntitled')}
            </span>
            <span className="block text-sm tabular-nums text-ink-muted">
              {t('bpActiveCounts')
                .replace('{looks}', String(LOOK_RECIPES.filter((recipe) => isLookInstalled(draft, recipe)).length))
                .replace('{stack}', String(draft.stack.length))
                .replace('{skills}', String(draft.enabledSkillIds.length))}
            </span>
          </p>
          <div className="flex gap-2 max-sm:w-full">
            <Button variant="outline" onClick={onClose} className="max-sm:flex-1">
              {t('bpNewProject')}
            </Button>
            <Button onClick={onContinue} className="max-sm:flex-1">
              {t('bpContinue')}
            </Button>
          </div>
        </aside>
      )}
    </div>
  );
};
