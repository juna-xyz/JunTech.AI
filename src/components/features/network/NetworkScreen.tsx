import React, { useState } from 'react';
import type { AppPath, NetworkTab } from '../../../types';
import { useSettings } from '../../../context/SettingsContext';
import { SHELL_COPY } from '../../../i18n/network/shell';
import type { LabId } from '../../../services/network/labTypes';
import { SubNav } from '../../common/SubNav';
import { NetworkCalcTab } from './NetworkCalcTab';
import { NetworkLabTab } from './NetworkLabTab';
import { NetworkLearnTab } from './NetworkLearnTab';
import { NetworkReviewTab } from './NetworkReviewTab';

const TAB_PATHS: Record<NetworkTab, AppPath> = {
  learn: '/network',
  lab: '/network/lab',
  calc: '/network/calc',
  review: '/network/review',
};
const TABS: NetworkTab[] = ['learn', 'lab', 'calc', 'review'];

interface NetworkScreenProps {
  sub: NetworkTab;
  onNavigate: (path: AppPath) => void;
}

const NetworkScreen: React.FC<NetworkScreenProps> = ({ sub, onNavigate }) => {
  const { language } = useSettings();
  const copy = SHELL_COPY[language];
  const [requestedLab, setRequestedLab] = useState<LabId | null>(null);

  const content: Record<NetworkTab, React.ReactNode> = {
    learn: (
      <NetworkLearnTab
        onOpenLab={(labId) => {
          setRequestedLab(labId);
          onNavigate(TAB_PATHS.lab);
        }}
      />
    ),
    lab: <NetworkLabTab initialLabId={requestedLab} onConsumeInitialLab={() => setRequestedLab(null)} />,
    calc: <NetworkCalcTab />,
    review: <NetworkReviewTab />,
  };

  return (
    <div className="space-y-8 sm:space-y-10">
      <SubNav
        label={copy.navLabel}
        current={TAB_PATHS[sub]}
        onNavigate={onNavigate}
        items={TABS.map((tab) => ({ path: TAB_PATHS[tab], label: copy.tabs[tab].label }))}
      />
      {/* Tabs stay mounted, so terminal work and pasted text survive a look at another tab. */}
      {TABS.map((tab) => (
        <div key={tab} hidden={tab !== sub} className="space-y-8">
          <header className="max-w-3xl">
            <h1 className="text-balance text-3xl font-extrabold tracking-[-0.03em] text-ink sm:text-5xl">{copy.tabs[tab].title}</h1>
            <p className="mt-3 max-w-[62ch] text-pretty text-base leading-relaxed text-ink-secondary sm:text-lg">
              {copy.tabs[tab].description}
            </p>
          </header>
          {content[tab]}
        </div>
      ))}
    </div>
  );
};

export default NetworkScreen;
