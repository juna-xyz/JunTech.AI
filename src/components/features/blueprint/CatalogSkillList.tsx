import React from 'react';
import type { BlueprintSkill } from '../../../types';
import { useSettings } from '../../../context/SettingsContext';
import { SKILL_CATEGORIES } from '../../../services/blueprint/skills';
import { CATEGORY_LABELS, SKILL_DESCRIPTIONS } from './catalogCopy';
import { InstallButton } from './InstallButton';

interface CatalogSkillListProps {
  skills: BlueprintSkill[];
  enabledIds: string[];
  onToggle: (skill: BlueprintSkill, isInstalled: boolean) => void;
}

export const CatalogSkillList: React.FC<CatalogSkillListProps> = ({ skills, enabledIds, onToggle }) => {
  const { t } = useSettings();
  return (
    <div className="space-y-9">
      {SKILL_CATEGORIES.map((category) => {
        const items = skills.filter((skill) => skill.category === category);
        if (items.length === 0) return null;
        return (
          <section key={category} aria-labelledby={`bp-skills-${category}`}>
            <h3 id={`bp-skills-${category}`} className="mb-2.5 text-base font-semibold text-ink-secondary">
              {t(CATEGORY_LABELS[category])}
            </h3>
            <ul className="divide-y divide-hairline border-y border-hairline-strong">
              {items.map((skill) => {
                const isInstalled = enabledIds.includes(skill.id);
                return (
                  <li key={skill.id} className="flex items-center justify-between gap-4 py-4">
                    <div className="min-w-0 md:grid md:flex-1 md:grid-cols-[minmax(0,2fr)_minmax(0,5fr)] md:items-baseline md:gap-8">
                      <h4 className="text-lg font-bold tracking-tight text-ink">{skill.name}</h4>
                      <div className="text-sm leading-relaxed text-ink-muted">
                        <p>{t(SKILL_DESCRIPTIONS[skill.id])}</p>
                        {skill.source && (
                          <p>
                            {t('bpSkillSource')}{' '}
                            <a
                              href={`https://github.com/${skill.source}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="break-words text-accent underline decoration-transparent underline-offset-2 transition-colors hover:decoration-current"
                            >
                              {skill.source}
                            </a>
                          </p>
                        )}
                      </div>
                    </div>
                    <InstallButton name={skill.name} isInstalled={isInstalled} onClick={() => onToggle(skill, isInstalled)} />
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
};
