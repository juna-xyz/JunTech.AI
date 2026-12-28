import React from 'react';
import { Check, CircleDashed } from 'lucide-react';
import type { BlueprintState } from '../../../types';
import { useSettings } from '../../../context/SettingsContext';
import { AGENT_ADAPTERS } from '../../../services/blueprint/compiler';
import { getActiveSkills } from '../../../services/blueprint/skills';

export type BlueprintPart = 'idea' | 'scope' | 'stack' | 'agent';

const MAX_ROWS = 4;

interface TileProps {
  title: string;
  part: BlueprintPart;
  onOpen: (part: BlueprintPart) => void;
  className?: string;
  children: React.ReactNode;
}

/** The heading's button covers the tile, so the whole tile is one target with one name. */
const Tile: React.FC<TileProps> = ({ title, part, onOpen, className = '', children }) => (
  <section className={`relative flex min-w-0 flex-col gap-3 rounded-control border border-hairline-strong p-4 transition-colors hover:border-control-line sm:p-5 ${className}`}>
    <h3 className="text-base font-bold tracking-tight text-ink">
      <button
        type="button"
        onClick={() => onOpen(part)}
        className="text-left after:absolute after:inset-0 after:rounded-control focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-accent"
      >
        {title}
      </button>
    </h3>
    {children}
  </section>
);

interface RowsProps<T> {
  items: T[];
  render: (item: T) => React.ReactNode;
}

function Rows<T extends { key: string }>({ items, render }: RowsProps<T>) {
  const hidden = items.length - MAX_ROWS;
  return (
    <ul className="space-y-1.5 text-sm leading-snug">
      {items.slice(0, MAX_ROWS).map((item) => (
        <li key={item.key} className="flex min-w-0 items-center justify-between gap-3">
          {render(item)}
        </li>
      ))}
      {hidden > 0 && <li className="tabular-nums text-ink-muted">+{hidden}</li>}
    </ul>
  );
}

interface BlueprintSummaryBentoProps {
  draft: BlueprintState;
  tokenLabel: string;
  onOpen: (part: BlueprintPart) => void;
}

export const BlueprintSummaryBento: React.FC<BlueprintSummaryBentoProps> = ({ draft, tokenLabel, onOpen }) => {
  const { t } = useSettings();
  const features = draft.features.filter((item) => item.trim());
  const skills = getActiveSkills(draft);
  const summary = draft.goal.trim() || draft.idea.trim();
  const phases = [
    { title: t('bpSumPhase1'), body: t('bpSumPhase1Body') },
    { title: t('bpSumPhase2'), body: features.join(', ') || t('bpSumPhase2Empty') },
    { title: t('bpSumPhase3'), body: t('bpSumPhase3Body') },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Tile title={t('bpSumPrd')} part="idea" onOpen={onOpen} className="bg-surface-muted">
        <p className={`line-clamp-4 break-words text-base leading-relaxed ${summary ? 'text-ink' : 'text-ink-muted'}`}>
          {summary || t('bpSumNoIdea')}
        </p>
        <p className="mt-auto line-clamp-2 break-words text-sm leading-relaxed text-ink-muted">
          {draft.users.trim() ? t('bpSumFor').replace('{users}', () => draft.users.trim()) : t('bpSumNoUsers')}
        </p>
        <p className="text-sm font-semibold tabular-nums text-ink">{t('bpSumFeatures').replace('{count}', String(features.length))}</p>
      </Tile>

      <Tile title={t('bpSumRoadmap')} part="scope" onOpen={onOpen}>
        <ol className="space-y-3">
          {phases.map((phase, index) => (
            <li key={phase.title} className="grid grid-cols-[1.5rem_minmax(0,1fr)]">
              <span className="font-display text-base font-extrabold tabular-nums text-accent" aria-hidden="true">
                {index + 1}
              </span>
              <span className="text-sm leading-snug">
                <span className="block font-semibold text-ink">{phase.title}</span>
                <span className="line-clamp-3 break-words text-ink-muted">{phase.body}</span>
              </span>
            </li>
          ))}
        </ol>
      </Tile>

      <Tile title={t('bpSumStack')} part="stack" onOpen={onOpen}>
        {draft.stack.length === 0 && <p className="text-sm leading-relaxed text-ink-muted">{t('bpSumNoStack')}</p>}
        <Rows
          items={draft.stack.map((entry) => ({ ...entry, key: entry.id }))}
          render={(entry) => {
            const Icon = entry.libraryId ? Check : CircleDashed;
            return (
              <>
                <span className="min-w-0 truncate font-medium text-ink">{entry.name}</span>
                <span className={`flex shrink-0 items-center gap-1.5 ${entry.libraryId ? 'text-risk-low-ink' : 'text-ink-muted'}`}>
                  <Icon className="size-3.5 shrink-0" aria-hidden="true" />
                  {t(entry.libraryId ? 'bpSumVerified' : 'bpSumUnverified')}
                </span>
              </>
            );
          }}
        />
      </Tile>

      <Tile title={t('bpSumSkills')} part="agent" onOpen={onOpen} className="bg-surface-muted">
        {skills.length === 0 && <p className="text-sm leading-relaxed text-ink-muted">{t('bpSumNoSkills')}</p>}
        <Rows
          items={skills.map((skill) => ({ key: skill.id, name: skill.name }))}
          render={(skill) => <span className="min-w-0 truncate font-medium text-ink">{skill.name}</span>}
        />
        <p className="mt-auto flex flex-wrap justify-between gap-x-4 text-sm tabular-nums text-ink-muted">
          <span>{AGENT_ADAPTERS[draft.agent].name}</span>
          <span>{tokenLabel}</span>
        </p>
      </Tile>
    </div>
  );
};
