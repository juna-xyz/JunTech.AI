import React from 'react';
import { useSettings } from '../../../context/SettingsContext';

const NetworkScreen: React.FC = () => {
  const { t } = useSettings();
  return (
    <div className="mx-auto max-w-2xl py-10 text-center sm:py-16">
      <h1 className="text-balance text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{t('networkSoonTitle')}</h1>
      <p className="mt-4 text-base leading-relaxed text-ink-muted">{t('networkSoonBody')}</p>
    </div>
  );
};

export default NetworkScreen;
