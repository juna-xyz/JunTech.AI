import React, { useState } from 'react';
import { Check, Plus, Search } from 'lucide-react';
import type { BlueprintState } from '../../../types';
import { useSettings } from '../../../context/SettingsContext';
import {
  isLookInstalled,
  isPackInstalled,
  LOOK_RECIPES,
  matchesQuery,
  STACK_PACKS,
  toggleLook,
  togglePack,
  toggleSkill,
  type CatalogPatch,
  type CatalogTab,
} from '../../../services/blueprint/catalog';
import { LIBRARY_IDS } from '../../../services/blueprint/libraryIds';
import { BLUEPRINT_PRESETS, createBlueprint } from '../../../services/blueprint/presets';
import { BUILTIN_SKILLS } from '../../../services/blueprint/skills';
import { Button } from '../../ui/Button';
import { inputClass, Tabs } from './BlueprintFields';
import { LookPreview, StarterPreview } from './CatalogPreviews';
import { SKILL_DESCRIPTIONS, STARTER_COPY } from './catalogCopy';

const TAB_LABELS = {
  starters: 'bpCatStarters',
  looks: 'bpCatLooks',
  stacks: 'bpCatStacks',
  skills: 'bpCatSkills',
} as const;
const TABS: CatalogTab[] = ['starters', 'looks', 'stacks', 'skills'];

interface InstallButtonProps {
  name: string;
  isInstalled: boolean;
  onClick: () => void;
}

const InstallButton: React.FC<InstallButtonProps> = ({ name, isInstalled, onClick }) => {
  const { t } = useSettings();
  const Icon = isInstalled ? Check : Plus;
  return (
    <button
      type="button"
      aria-pressed={isInstalled}
      onClick={onClick}
      className="pressable inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-hairline-strong bg-surface px-4 text-sm font-semibold text-ink hover:border-control-line hover:bg-surface-elevated aria-pressed:border-brand-border aria-pressed:bg-brand-soft aria-pressed:text-accent"
    >
      <Icon className="size-4 shrink-0" aria-hidden="true" />
      {t(isInstalled ? 'bpInstalled' : 'bpInstall')}
      <span className="sr-only">{name}</span>
    </button>
  );
};

interface BlueprintCatalogProps {
  draft: BlueprintState | null;
  onStart: (presetId: string) => void;
  /** Receives the patch for the open project, or for a new blank one when nothing is open. */
  onInstall: (base: BlueprintState, patch: Partial<BlueprintState>) => void;
}

export const BlueprintCatalog: React.FC<BlueprintCatalogProps> = ({ draft, onStart, onInstall }) => {
  const { t, language } = useSettings();
  const [tab, setTab] = useState<CatalogTab>('starters');
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState('');

  const toggle = (name: string, isInstalled: boolean, getPatch: (state: BlueprintState) => CatalogPatch) => {
    const base = draft ?? createBlueprint('blank', language);
    const patch = getPatch(base);
    if (patch) onInstall(base, patch);
    setNotice(patch ? t(isInstalled ? 'bpRemovedNote' : 'bpInstalledNote').replace('{name}', name) : t('bpCatalogFull'));
  };

  const items = {
    starters: BLUEPRINT_PRESETS.filter(({ id, content }) =>
      matchesQuery(query, [t(STARTER_COPY[id].title), t(STARTER_COPY[id].description), ...content[language].stack.map(({ name }) => name)])
    ),
    looks: LOOK_RECIPES.filter((item) => matchesQuery(query, [item.name, item.description[language], item.text[language]])),
    stacks: STACK_PACKS.filter((item) => matchesQuery(query, [item.name, item.description[language], ...item.entries.map(({ name }) => name)])),
    skills: BUILTIN_SKILLS.filter((item) => matchesQuery(query, [item.name, t(SKILL_DESCRIPTIONS[item.id])])),
  };

  return (
    <section aria-labelledby="bp-catalog-heading" className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1.5">
          <h2 id="bp-catalog-heading" className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {t('bpCatalogHeading')}
          </h2>
          <p className="max-w-[60ch] text-base leading-relaxed text-ink-muted">{t('bpCatalogDesc')}</p>
        </div>
        <div className="relative w-full lg:max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
          <input
            type="search"
            aria-label={t('bpCatalogSearch')}
            placeholder={t('bpCatalogSearchPlaceholder')}
            value={query}
            maxLength={60}
            onChange={(event) => setQuery(event.target.value)}
            className={`${inputClass} pl-10`}
          />
        </div>
      </div>

      <Tabs
        label={t('bpCatalogTabs')}
        idPrefix="bp-catalog"
        value={tab}
        onChange={setTab}
        options={TABS.map((id) => ({
          id,
          label: query.trim() ? `${t(TAB_LABELS[id])} (${items[id].length})` : t(TAB_LABELS[id]),
        }))}
        className="max-sm:grid max-sm:grid-cols-2"
      />

      {TABS.map((id) => (
        <div key={id} id={`bp-catalog-panel-${id}`} role="tabpanel" aria-labelledby={`bp-catalog-tab-${id}`} hidden={id !== tab}>
          {items[id].length === 0 && (
            <div className="space-y-4 rounded-card border border-dashed border-control-line px-5 py-10 text-center">
              <p className="break-words text-base text-ink-secondary">{t('bpCatalogEmpty').replace('{query}', query.trim())}</p>
              <Button variant="outline" onClick={() => setQuery('')}>
                {t('bpCatalogClear')}
              </Button>
            </div>
          )}

          {id === 'starters' && (
            <ul className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
              {items.starters.map((preset) => (
                <li key={preset.id} className="group relative">
                  <div aria-hidden="true" className="h-44 overflow-hidden rounded-card border border-hairline-strong bg-surface-elevated px-6 pt-6">
                    <div className="h-full transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:-translate-y-1.5">
                      <StarterPreview id={preset.id} />
                    </div>
                  </div>
                  <h3 className="mt-3.5 text-lg font-bold tracking-tight text-ink">
                    <button
                      type="button"
                      onClick={() => onStart(preset.id)}
                      className="text-left after:absolute after:inset-0 after:rounded-card focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-accent"
                    >
                      {t(STARTER_COPY[preset.id].title)}
                    </button>
                  </h3>
                  <p className="mt-0.5 text-sm leading-relaxed text-ink-muted">{t(STARTER_COPY[preset.id].description)}</p>
                </li>
              ))}
            </ul>
          )}

          {id === 'looks' && (
            <ul className="grid gap-5 sm:grid-cols-2">
              {items.looks.map((recipe) => {
                const isInstalled = draft !== null && isLookInstalled(draft, recipe);
                return (
                  <li key={recipe.id} className="overflow-hidden rounded-card border border-hairline-strong bg-surface">
                    <div aria-hidden="true" className="h-40 overflow-hidden border-b border-hairline bg-canvas">
                      <LookPreview id={recipe.id} />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 p-4 sm:p-5">
                      <div className="min-w-0 flex-1 basis-52">
                        <h3 className="text-base font-bold text-ink">{recipe.name}</h3>
                        <p className="text-sm leading-relaxed text-ink-muted">{recipe.description[language]}</p>
                      </div>
                      <InstallButton
                        name={recipe.name}
                        isInstalled={isInstalled}
                        onClick={() => toggle(recipe.name, isInstalled, (state) => toggleLook(state, recipe))}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {(id === 'stacks' || id === 'skills') && items[id].length > 0 && (
            <ul className="divide-y divide-hairline border-y border-hairline-strong">
              {id === 'stacks' &&
                items.stacks.map((pack) => {
                  const isInstalled = draft !== null && isPackInstalled(draft, pack);
                  return (
                    <li key={pack.id} className="grid gap-x-8 gap-y-3 py-5 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)_auto] md:items-center">
                      <div>
                        <h3 className="text-lg font-bold tracking-tight text-ink">{pack.name}</h3>
                        <p className="text-sm leading-relaxed text-ink-muted">{pack.description[language]}</p>
                      </div>
                      <ul className="space-y-1 text-sm">
                        {pack.entries.map((entry) => (
                          <li key={entry.name} className="flex flex-wrap items-baseline gap-x-2">
                            <span className="font-semibold text-ink">{entry.name}</span>
                            <span className="break-all text-ink-muted">{LIBRARY_IDS[entry.name]}</span>
                          </li>
                        ))}
                      </ul>
                      <InstallButton
                        name={pack.name}
                        isInstalled={isInstalled}
                        onClick={() => toggle(pack.name, isInstalled, (state) => togglePack(state, pack))}
                      />
                    </li>
                  );
                })}
              {id === 'skills' &&
                items.skills.map((skill) => {
                  const isInstalled = draft?.enabledSkillIds.includes(skill.id) ?? false;
                  return (
                    <li key={skill.id} className="flex items-center justify-between gap-4 py-4">
                      <div className="min-w-0 md:grid md:flex-1 md:grid-cols-[minmax(0,2fr)_minmax(0,5fr)] md:items-baseline md:gap-8">
                        <h3 className="text-lg font-bold tracking-tight text-ink">{skill.name}</h3>
                        <p className="text-sm leading-relaxed text-ink-muted">{t(SKILL_DESCRIPTIONS[skill.id])}</p>
                      </div>
                      <InstallButton
                        name={skill.name}
                        isInstalled={isInstalled}
                        onClick={() => toggle(skill.name, isInstalled, (state) => toggleSkill(state, skill.id))}
                      />
                    </li>
                  );
                })}
            </ul>
          )}
        </div>
      ))}
      <p role="status" className="sr-only">
        {notice}
      </p>
    </section>
  );
};
