import React, { useId, useMemo, useState } from 'react';
import { FileText } from 'lucide-react';
import type { AppPath, BlueprintState } from '../../../types';
import { useSettings } from '../../../context/SettingsContext';
import { compile, getFileName, toMarkdown } from '../../../services/blueprint/compiler';
import { createFromExample, createFromIdea, IDEA_EXAMPLES } from '../../../services/blueprint/ideas';
import { LIMITS } from '../../../services/blueprint/storage';
import { Button } from '../../ui/Button';
import { PanelHeader } from './HubPanel';

const VISIBLE_LINES = 26;

const lineClass = (line: string) => {
  if (line.startsWith('# ')) return 'text-base font-semibold text-accent';
  if (line.startsWith('#')) return 'font-semibold text-ink';
  return 'text-ink-muted';
};

interface HubBlueprintPanelProps {
  onNavigate: (path: AppPath) => void;
  onStart: (project: BlueprintState) => void;
}

export const HubBlueprintPanel: React.FC<HubBlueprintPanelProps> = ({ onNavigate, onStart }) => {
  const { t, language } = useSettings();
  const inputId = useId();
  const [exampleId, setExampleId] = useState<string | null>(IDEA_EXAMPLES[0].id);
  const [typed, setTyped] = useState('');

  const example = IDEA_EXAMPLES.find((item) => item.id === exampleId);
  const project = useMemo(
    () => (example ? createFromExample(example, language) : createFromIdea(typed, language)),
    [example, typed, language]
  );
  // The real compiler, so the sheet shows the file the visitor will get. The summary table is left out for space.
  const lines = useMemo(
    () => toMarkdown(compile(project).filter((block) => block.kind !== 'table')).split('\n').slice(0, VISIBLE_LINES),
    [project]
  );
  const canStart = project.idea.length > 0;

  return (
    <section className="relative grid overflow-hidden rounded-card border border-hairline-strong bg-surface sm:grid-cols-2">
      <div className="flex min-w-0 flex-col gap-6 p-5 sm:col-span-2 sm:p-7 sm:pb-0">
        <PanelHeader
          title={t('navBlueprint')}
          description={t('hubBlueprintDesc')}
          cta={t('hubBlueprintCta')}
          path="/blueprint"
          onNavigate={onNavigate}
        />
      </div>

      <form
        className="flex min-w-0 flex-col gap-3 px-5 pb-6 sm:p-7"
        onSubmit={(event) => {
          event.preventDefault();
          if (canStart) onStart(project);
        }}
      >
        <label htmlFor={inputId} className="text-sm font-semibold text-ink">
          {t('hubIdeaLabel')}
        </label>
        <textarea
          id={inputId}
          rows={3}
          value={example ? example.content[language].idea : typed}
          maxLength={LIMITS.idea}
          placeholder={t('hubIdeaPlaceholder')}
          onChange={(event) => {
            setExampleId(null);
            setTyped(event.target.value);
          }}
          className="min-h-[8.5rem] w-full resize-none rounded-control border border-control-line bg-surface px-3.5 py-2.5 text-base leading-relaxed text-ink placeholder:text-ink-subtle"
        />
        <Button type="submit" disabled={!canStart}>
          {t('hubIdeaSubmit')}
        </Button>
        <div role="group" aria-label={t('hubIdeaExamples')} className="mt-auto flex flex-wrap gap-2 pt-2">
          {IDEA_EXAMPLES.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={item.id === exampleId}
              onClick={() => setExampleId(item.id)}
              className="pressable min-h-11 rounded-full border border-hairline-strong px-3.5 text-sm font-medium text-ink-secondary hover:border-control-line hover:text-ink aria-pressed:border-brand-border aria-pressed:bg-brand-soft aria-pressed:text-accent"
            >
              {item.content[language].label}
            </button>
          ))}
        </div>
      </form>

      {/* A look at the file, repeated in full on the Blueprint page, so assistive tech skips it here. */}
      <div aria-hidden="true" className="relative min-h-64 min-w-0 pl-5 sm:min-h-[25rem] sm:pl-0 sm:pt-7">
        <div className="absolute inset-y-0 left-5 right-0 overflow-hidden rounded-tl-card border-l border-t border-hairline-strong bg-surface-muted sm:left-0 sm:top-7">
          <p className="flex items-center gap-2 border-b border-hairline bg-surface px-4 py-2.5 text-sm font-medium text-ink-secondary">
            <FileText className="size-4 shrink-0 text-ink-muted" />
            <span className="truncate">{getFileName(project.projectName)}</span>
          </p>
          <div className="space-y-0.5 px-4 py-3 font-mono text-[13px] leading-relaxed">
            {lines.map((line, index) => (
              <p key={index} className={`min-h-[0.75rem] break-words ${lineClass(line)}`}>
                {line}
              </p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
