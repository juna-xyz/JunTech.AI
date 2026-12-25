import React, { useId, useState } from 'react';
import { ChevronDown, Code2, ListChecks, Palette, Trash2, type LucideIcon } from 'lucide-react';
import type { BlueprintSkill, BlueprintState, SkillCategory } from '../../../types';
import type { TranslationKey } from '../../../i18n/translations';
import type { BlueprintPatch } from '../../../hooks/useBlueprintDraft';
import { useSettings } from '../../../context/SettingsContext';
import { createId } from '../../../services/blueprint/presets';
import { BUILTIN_SKILLS, SKILL_CATEGORIES } from '../../../services/blueprint/skills';
import { LIMITS } from '../../../services/blueprint/storage';
import { Badge } from '../../ui/Badge';
import { Button } from '../../ui/Button';
import { buttonPressClass, Choice, pressClass, TextField, ToggleRow } from './BlueprintFields';

const CATEGORY_META: Record<SkillCategory, { icon: LucideIcon; label: TranslationKey }> = {
  engineering: { icon: Code2, label: 'bpCategoryEngineering' },
  design: { icon: Palette, label: 'bpCategoryDesign' },
  qa: { icon: ListChecks, label: 'bpCategoryQa' },
};

const DESCRIPTIONS: Record<string, TranslationKey> = {
  ponytail: 'bpSkillPonytail',
  'code-deslop': 'bpSkillDeslop',
  'ui-ux-pro-max': 'bpSkillUiux',
  impeccable: 'bpSkillImpeccable',
  'frontend-design': 'bpSkillFrontend',
  'emil-design-eng': 'bpSkillEmil',
  'design-taste-frontend': 'bpSkillTaste',
  'break-ui': 'bpSkillBreak',
  'a11y-debugging': 'bpSkillA11y',
};

const summaryClass = `flex min-h-11 cursor-pointer list-none flex-wrap items-center gap-x-3 gap-y-1 rounded-control py-2 [&::-webkit-details-marker]:hidden`;
const chevronClass =
  'ml-auto size-4 shrink-0 text-ink-muted transition-transform duration-150 group-open:rotate-180';

interface CustomSkillFormProps {
  onAdd: (skill: BlueprintSkill) => void;
}

const CustomSkillForm: React.FC<CustomSkillFormProps> = ({ onAdd }) => {
  const { t } = useSettings();
  const errorId = useId();
  const [name, setName] = useState('');
  const [category, setCategory] = useState<SkillCategory>('engineering');
  const [rulesText, setRulesText] = useState('');
  const [isInvalid, setIsInvalid] = useState(false);

  const save = () => {
    const rules = rulesText
      .split('\n')
      .map((rule) => rule.trim().slice(0, LIMITS.listItem))
      .filter(Boolean);
    if (!name.trim() || rules.length === 0 || rules.length > LIMITS.customRules) {
      setIsInvalid(true);
      return;
    }
    onAdd({ id: `custom-${createId()}`, name: name.trim(), category, isCustom: true, summary: '', rules });
    setName('');
    setRulesText('');
    setIsInvalid(false);
  };

  return (
    <div className="space-y-4 pb-4 pt-2">
      <TextField
        label={t('bpCustomName')}
        value={name}
        onChange={setName}
        maxLength={60}
        placeholder={t('bpCustomNamePlaceholder')}
      />
      <Choice
        label={t('bpCustomCategory')}
        value={category}
        onChange={setCategory}
        options={SKILL_CATEGORIES.map((id) => ({ id, label: t(CATEGORY_META[id].label) }))}
      />
      <TextField
        label={t('bpCustomRules')}
        help={t('bpCustomRulesHelp')}
        value={rulesText}
        onChange={setRulesText}
        maxLength={LIMITS.listItem * LIMITS.customRules}
        rows={3}
        placeholder={t('bpCustomRulesPlaceholder')}
      />
      <p id={errorId} role="alert" className="text-sm text-risk-high-ink empty:hidden">
        {isInvalid ? t('bpCustomInvalid') : ''}
      </p>
      <Button variant="outline" onClick={save} aria-describedby={errorId} className={buttonPressClass}>
        {t('bpCustomSave')}
      </Button>
    </div>
  );
};

interface BlueprintSkillPickerProps {
  draft: BlueprintState;
  onUpdate: (patch: BlueprintPatch) => void;
}

export const BlueprintSkillPicker: React.FC<BlueprintSkillPickerProps> = ({ draft, onUpdate }) => {
  const { t } = useSettings();
  const skills = [...BUILTIN_SKILLS, ...draft.customSkills];

  const toggle = (id: string, enabled: boolean) =>
    onUpdate((current) => ({
      enabledSkillIds: enabled
        ? [...current.enabledSkillIds, id]
        : current.enabledSkillIds.filter((item) => item !== id),
    }));

  const addCustom = (skill: BlueprintSkill) =>
    onUpdate((current) => ({
      customSkills: [...current.customSkills, skill],
      enabledSkillIds: [...current.enabledSkillIds, skill.id],
    }));

  const deleteCustom = (id: string) =>
    onUpdate((current) => ({
      customSkills: current.customSkills.filter((skill) => skill.id !== id),
      enabledSkillIds: current.enabledSkillIds.filter((item) => item !== id),
    }));

  return (
    <div className="min-w-0">
      <h3 className="text-sm font-semibold text-ink">{t('bpSkills')}</h3>
      <div className="mt-1.5 divide-y divide-hairline border-y border-hairline">
        {SKILL_CATEGORIES.map((category) => {
          const { icon: Icon, label } = CATEGORY_META[category];
          const items = skills.filter((skill) => skill.category === category);
          const activeCount = items.filter((skill) => draft.enabledSkillIds.includes(skill.id)).length;
          return (
            <details key={category} className="group">
              <summary className={summaryClass}>
                <Badge className="gap-1.5">
                  <span className="inline-flex items-center gap-1.5">
                    <Icon className="size-3.5 shrink-0" aria-hidden="true" />
                    {t(label)}
                  </span>
                </Badge>
                <span className="text-sm tabular-nums text-ink-muted">
                  {t('bpSkillCount')
                    .replace('{active}', String(activeCount))
                    .replace('{total}', String(items.length))}
                </span>
                <ChevronDown className={chevronClass} aria-hidden="true" />
              </summary>
              <div className="pb-3">
                {items.map((skill) => (
                  <div key={skill.id} className="flex items-start gap-1">
                    <ToggleRow
                      label={skill.name}
                      description={skill.isCustom ? skill.rules.join(' ') : t(DESCRIPTIONS[skill.id])}
                      checked={draft.enabledSkillIds.includes(skill.id)}
                      onChange={(enabled) => toggle(skill.id, enabled)}
                    />
                    {skill.isCustom && (
                      <button
                        type="button"
                        onClick={() => deleteCustom(skill.id)}
                        aria-label={t('bpCustomDelete').replace('{name}', skill.name)}
                        className={`grid size-11 shrink-0 place-items-center rounded-control text-ink-muted ${pressClass}`}
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </details>
          );
        })}
        <details className="group">
          <summary className={`${summaryClass} text-sm font-semibold text-accent`}>
            {t('bpCustomAdd')}
            <ChevronDown className={chevronClass} aria-hidden="true" />
          </summary>
          {draft.customSkills.length >= LIMITS.customSkills ? (
            <p className="pb-4 text-sm text-ink-muted">{t('bpCustomFull')}</p>
          ) : (
            <CustomSkillForm onAdd={addCustom} />
          )}
        </details>
      </div>
    </div>
  );
};
