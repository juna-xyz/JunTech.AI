import React from 'react';
import type { AppPath, BlueprintState } from '../../../types';
import { useSettings } from '../../../context/SettingsContext';
import { HeroMeshCanvas } from './HeroMeshCanvas';
import { HubBlueprintPanel } from './HubBlueprintPanel';
import { HubCysecPanel } from './HubCysecPanel';
import { HubNetworkPanel } from './HubNetworkPanel';
import { SlantedTechTicker } from './SlantedTechTicker';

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
        <HeroMeshCanvas />
        <div className="relative mx-auto w-full max-w-6xl px-4 pb-6 pt-8 text-center sm:px-6 sm:pt-12">
          <h1 className="mx-auto max-w-[18ch] text-balance text-[clamp(2.25rem,10vw,2.875rem)] font-extrabold leading-[1.02] tracking-[-0.035em] text-ink sm:text-[clamp(2.875rem,6vw,4.25rem)]">
            {t('hubHeading')}
          </h1>
          <p className="mx-auto mt-5 max-w-[56ch] text-pretty text-base leading-relaxed text-ink-secondary sm:text-lg">
            {t('hubLead')}
          </p>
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
