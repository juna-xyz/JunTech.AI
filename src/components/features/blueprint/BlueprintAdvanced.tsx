import React from 'react';
import { ChevronDown } from 'lucide-react';
import type { BlueprintAgent, BlueprintKeys, BlueprintState } from '../../../types';
import type { TranslationKey } from '../../../i18n/translations';
import type { BlueprintPatch } from '../../../hooks/useBlueprintDraft';
import { useSettings } from '../../../context/SettingsContext';
import { AGENT_ADAPTERS } from '../../../services/blueprint/compiler';
import { getActiveSkills } from '../../../services/blueprint/skills';
import { LIMITS } from '../../../services/blueprint/storage';
import { GlossaryTerms, ListField, TextField, ToggleRow } from './BlueprintFields';
import { BlueprintSkillPicker } from './BlueprintSkillPicker';
import { StackPicker } from './StackPicker';

const AGENTS: Array<{ id: BlueprintAgent; description: TranslationKey }> = [
  { id: 'claude-code', description: 'bpAgentClaude' },
  { id: 'antigravity', description: 'bpAgentAntigravity' },
  { id: 'cursor', description: 'bpAgentCursor' },
  { id: 'codex', description: 'bpAgentCodex' },
];

interface PartProps {
  id: string;
  title: string;
  /** What the part holds right now, so it can stay closed. */
  state: string;
  children: React.ReactNode;
}

const Part: React.FC<PartProps> = ({ id, title, state, children }) => (
  <details id={id} className="group">
    <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-5 py-3 -outline-offset-2 transition-colors hover:bg-surface-elevated sm:px-6 [&::-webkit-details-marker]:hidden">
      <span className="min-w-0 flex-1">
        <span className="block text-base font-semibold text-ink">{title}</span>
        <span className="block text-sm tabular-nums text-ink-muted">{state}</span>
      </span>
      <ChevronDown className="size-5 shrink-0 text-ink-muted transition-transform duration-150 group-open:rotate-180" aria-hidden="true" />
    </summary>
    <div className="space-y-5 px-5 pb-6 pt-2 sm:px-6">{children}</div>
  </details>
);

interface BlueprintAdvancedProps {
  draft: BlueprintState;
  keys: BlueprintKeys;
  onUpdate: (patch: BlueprintPatch) => void;
}

export const BlueprintAdvanced: React.FC<BlueprintAdvancedProps> = ({ draft, keys, onUpdate }) => {
  const { t } = useSettings();
  const notes = [draft.goal, ...draft.outOfScope, ...draft.constraints].filter((item) => item.trim()).length;
  const verified = draft.stack.filter((entry) => entry.libraryId).length;

  return (
    <section aria-labelledby="bp-advanced-heading" className="divide-y divide-hairline">
      <div className="space-y-1 px-5 py-5 sm:px-6">
        <h2 id="bp-advanced-heading" className="text-lg font-bold tracking-tight text-ink">
          {t('bpAdvanced')}
        </h2>
        <p className="text-sm leading-relaxed text-ink-muted">{t('bpAdvancedHelp')}</p>
      </div>

      <Part id="bp-part-scope" title={t('bpPartScope')} state={t('bpPartScopeState').replace('{count}', String(notes))}>
        <TextField
          label={t('bpGoal')}
          value={draft.goal}
          onChange={(goal) => onUpdate({ goal })}
          maxLength={LIMITS.longText}
          rows={2}
          placeholder={t('bpGoalPlaceholder')}
        />
        <ListField label={t('bpOutOfScope')} items={draft.outOfScope} onChange={(outOfScope) => onUpdate({ outOfScope })} rows={3} />
        <ListField
          label={t('bpConstraints')}
          items={draft.constraints}
          onChange={(constraints) => onUpdate({ constraints })}
          rows={3}
          placeholder={t('bpConstraintsPlaceholder')}
        />
      </Part>

      <Part
        id="bp-part-stack"
        title={t('bpPartStack')}
        state={t('bpPartStackState').replace('{total}', String(draft.stack.length)).replace('{verified}', String(verified))}
      >
        <GlossaryTerms
          terms={[
            { term: 'Tech stack', definition: t('bpGlossaryStack') },
            { term: 'Context7', definition: t('bpGlossaryContext7') },
            { term: 'MCP', definition: t('bpGlossaryMcp') },
          ]}
        />
        <StackPicker stack={draft.stack} userKey={keys.context7} onChange={(stack) => onUpdate({ stack })} />
      </Part>

      <Part
        id="bp-part-agent"
        title={t('bpPartAgent')}
        state={t('bpPartAgentState')
          .replace('{agent}', AGENT_ADAPTERS[draft.agent].name)
          .replace('{count}', String(getActiveSkills(draft).length))}
      >
        <GlossaryTerms
          terms={[
            { term: 'Agent', definition: t('bpGlossaryAgent') },
            { term: 'Skill', definition: t('bpGlossarySkill') },
          ]}
        />
        <fieldset className="min-w-0">
          <legend className="text-sm font-semibold text-ink">{t('bpAgent')}</legend>
          <div className="mt-1.5 divide-y divide-hairline border-y border-hairline">
            {AGENTS.map(({ id, description }) => (
              <label key={id} className="flex min-h-11 cursor-pointer items-start gap-3 py-2.5">
                <input
                  type="radio"
                  name="bp-agent"
                  checked={draft.agent === id}
                  onChange={() => onUpdate({ agent: id })}
                  className="mt-0.5 size-5 shrink-0 accent-cta"
                />
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-ink">{AGENT_ADAPTERS[id].name}</span>
                  <span className="block text-sm text-ink-muted">{t(description)}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <BlueprintSkillPicker draft={draft} onUpdate={onUpdate} />
        <div>
          <ToggleRow
            label={t('bpUseContext7')}
            description={t('bpUseContext7Desc')}
            checked={draft.includeContext7}
            onChange={(includeContext7) => onUpdate({ includeContext7 })}
          />
          <ToggleRow
            label={t('bpAskFirst')}
            description={t('bpAskFirstDesc')}
            checked={draft.askFirst}
            onChange={(askFirst) => onUpdate({ askFirst })}
          />
        </div>
      </Part>
    </section>
  );
};
