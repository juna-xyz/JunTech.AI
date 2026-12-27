import React from 'react';
import type { BlueprintAgent, BlueprintKeys, BlueprintState } from '../../../types';
import type { TranslationKey } from '../../../i18n/translations';
import type { BlueprintPatch } from '../../../hooks/useBlueprintDraft';
import { useSettings } from '../../../context/SettingsContext';
import { AGENT_ADAPTERS } from '../../../services/blueprint/compiler';
import { LIMITS } from '../../../services/blueprint/storage';
import { Button } from '../../ui/Button';
import { Card } from '../../ui/Card';
import { BlueprintAutoFill } from './BlueprintAutoFill';
import { buttonPressClass, GlossaryTerms, TextField, ToggleRow } from './BlueprintFields';
import { BlueprintSkillPicker } from './BlueprintSkillPicker';
import { StackPicker } from './StackPicker';

const AGENTS: Array<{ id: BlueprintAgent; description: TranslationKey }> = [
  { id: 'claude-code', description: 'bpAgentClaude' },
  { id: 'antigravity', description: 'bpAgentAntigravity' },
  { id: 'cursor', description: 'bpAgentCursor' },
  { id: 'codex', description: 'bpAgentCodex' },
];

interface SectionProps {
  number: number;
  title: string;
  help: string;
  children: React.ReactNode;
}

const Section: React.FC<SectionProps> = ({ number, title, help, children }) => (
  <section aria-labelledby={`bp-section-${number}`} className="space-y-5 p-5 sm:p-6">
    <div className="space-y-1.5">
      <h2 id={`bp-section-${number}`} className="flex items-baseline gap-2.5 text-xl font-bold tracking-tight text-ink">
        <span className="tabular-nums text-ink-muted">{number}</span>
        {title}
      </h2>
      <p className="max-w-[60ch] text-sm leading-relaxed text-ink-muted">{help}</p>
    </div>
    {children}
  </section>
);

interface BlueprintEditorProps {
  draft: BlueprintState;
  keys: BlueprintKeys;
  onUpdate: (patch: BlueprintPatch) => void;
  onOpenKeys: () => void;
  onShowResult: () => void;
}

export const BlueprintEditor: React.FC<BlueprintEditorProps> = ({
  draft,
  keys,
  onUpdate,
  onOpenKeys,
  onShowResult,
}) => {
  const { t } = useSettings();

  const listField = (
    field: 'features' | 'outOfScope' | 'constraints',
    label: TranslationKey,
    rows: number,
    placeholder?: TranslationKey
  ) => (
    <TextField
      label={t(label)}
      help={t('bpOnePerLine')}
      value={draft[field].join('\n')}
      onChange={(value) =>
        onUpdate({
          [field]: value
            .split('\n')
            .slice(0, LIMITS.listItems)
            .map((item) => item.slice(0, LIMITS.listItem)),
        })
      }
      maxLength={LIMITS.listItem * LIMITS.listItems}
      rows={rows}
      placeholder={placeholder && t(placeholder)}
    />
  );

  return (
    <Card padding="none" className="divide-y divide-hairline">
      <Section number={1} title={t('bpSection1')} help={t('bpSection1Help')}>
        <TextField
          label={t('bpName')}
          value={draft.projectName}
          onChange={(projectName) => onUpdate({ projectName })}
          maxLength={LIMITS.shortText}
          placeholder={t('bpNamePlaceholder')}
          required
        />
        <TextField
          label={t('bpIdea')}
          value={draft.idea}
          onChange={(idea) => onUpdate({ idea })}
          maxLength={LIMITS.idea}
          rows={5}
          placeholder={t('bpIdeaPlaceholder')}
          required
          showCount
        />
        <BlueprintAutoFill draft={draft} userKey={keys.gemini} onUpdate={onUpdate} onOpenKeys={onOpenKeys} />
        <TextField
          label={t('bpUsers')}
          value={draft.users}
          onChange={(users) => onUpdate({ users })}
          maxLength={LIMITS.longText}
          rows={2}
          placeholder={t('bpUsersPlaceholder')}
        />
        <TextField
          label={t('bpGoal')}
          value={draft.goal}
          onChange={(goal) => onUpdate({ goal })}
          maxLength={LIMITS.longText}
          rows={2}
          placeholder={t('bpGoalPlaceholder')}
        />
      </Section>

      <Section number={2} title={t('bpSection2')} help={t('bpSection2Help')}>
        {listField('features', 'bpFeatures', 5)}
        {listField('outOfScope', 'bpOutOfScope', 3)}
        {listField('constraints', 'bpConstraints', 3, 'bpConstraintsPlaceholder')}
        <TextField
          label={t('bpLook')}
          value={draft.lookAndFeel}
          onChange={(lookAndFeel) => onUpdate({ lookAndFeel })}
          maxLength={LIMITS.longText}
          rows={2}
          placeholder={t('bpLookPlaceholder')}
        />
      </Section>

      <Section
        number={3}
        title={`${t('bpSection3')} (${t('bpOptional')})`}
        help={t('bpSection3Help')}
      >
        <GlossaryTerms
          terms={[
            { term: 'Tech stack', definition: t('bpGlossaryStack') },
            { term: 'Context7', definition: t('bpGlossaryContext7') },
            { term: 'MCP', definition: t('bpGlossaryMcp') },
          ]}
        />
        <StackPicker stack={draft.stack} userKey={keys.context7} onChange={(stack) => onUpdate({ stack })} />
      </Section>

      <Section number={4} title={t('bpSection4')} help={t('bpSection4Help')}>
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
      </Section>

      <div className="p-5 lg:hidden">
        <Button onClick={onShowResult} className={`w-full ${buttonPressClass}`}>
          {t('bpSeeResult')}
        </Button>
      </div>
    </Card>
  );
};
