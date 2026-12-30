import React from 'react';
import { DraftingCompass, Network, ShieldCheck } from 'lucide-react';
import type { AppPath, BlueprintState } from '../../../types';
import { useSettings } from '../../../context/SettingsContext';
import { AppLink } from '../../ui/AppLink';
import { HeroMeshCanvas } from './HeroMeshCanvas';
import { HubBlueprintPanel } from './HubBlueprintPanel';
import { HubCysecPanel } from './HubCysecPanel';
import { HubNetworkPanel } from './HubNetworkPanel';
import { SlantedTechTicker } from './SlantedTechTicker';

const QUICK_LINKS = [
  { path: '/blueprint', label: 'navBlueprint', icon: DraftingCompass },
  { path: '/cysec', label: 'navCysec', icon: ShieldCheck },
  { path: '/network', label: 'navNetwork', icon: Network },
] as const;

interface HomeHubScreenProps {
  onNavigate: (path: AppPath) => void;
  onStartBlueprint: (project: BlueprintState) => void;
}

export const HomeHubScreen: React.FC<HomeHubScreenProps> = ({ onNavigate, onStartBlueprint }) => {
  const { t } = useSettings();

  return (
    <>
      {/* Pulled up under the header so the mesh does not stop at a hard edge below it. */}
      <div className="relative -mt-20 pt-20">
        <div aria-hidden="true" className="hero-nodes backdrop pointer-events-none absolute inset-0" />
        <HeroMeshCanvas />
        <div className="relative mx-auto w-full max-w-6xl px-4 pb-6 pt-8 text-center sm:px-6 sm:pt-12">
          <p className="mb-4 font-mono text-xs text-ink-muted sm:mb-5 sm:text-sm">
            <span aria-hidden="true">$ juntech --local-first --no-account</span>
            <span className="sr-only">{t('hubEyebrow')}</span>
          </p>
          <h1 className="mx-auto max-w-[18ch] text-balance text-[clamp(2.25rem,10vw,2.875rem)] font-extrabold leading-[1.02] tracking-[-0.035em] text-ink sm:text-[clamp(2.875rem,6vw,4.25rem)]">
            {t('hubHeading')}
          </h1>
          <p className="mx-auto mt-5 max-w-[56ch] text-pretty text-base leading-relaxed text-ink-secondary sm:text-lg">
            {t('hubLead')}
          </p>
          <nav aria-label={t('hubQuickLinks')} className="mx-auto mt-6 grid max-w-md grid-cols-3 gap-2 sm:mt-7 sm:gap-3">
            {QUICK_LINKS.map(({ path, label, icon: Icon }) => (
              <AppLink
                key={path}
                to={path}
                onNavigate={onNavigate}
                className="pressable inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-hairline-strong bg-surface text-sm font-semibold text-ink hover:border-accent hover:bg-surface-elevated hover:text-accent focus-visible:border-accent focus-visible:text-accent sm:gap-2"
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                {t(label)}
              </AppLink>
            ))}
          </nav>
        </div>
      </div>

      <SlantedTechTicker />

      <div className="mx-auto grid w-full max-w-7xl gap-4 px-4 pb-14 sm:px-6 sm:pb-20 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-5 lg:px-8">
        <HubBlueprintPanel onNavigate={onNavigate} onStart={onStartBlueprint} />
        <HubCysecPanel onNavigate={onNavigate} />
        <div className="lg:col-span-2">
          <HubNetworkPanel onNavigate={onNavigate} />
        </div>
      </div>
    </>
  );
};
