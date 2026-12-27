import React from 'react';
import { ArrowRight, QrCode } from 'lucide-react';
import { useSettings } from '../../../context/SettingsContext';
import { Button } from '../../ui/Button';
import { DASHBOARD_COPY } from './dashboardData';

interface DashboardQrisCalloutProps {
  onOpenQris: () => void;
}

export const DashboardQrisCallout: React.FC<DashboardQrisCalloutProps> = ({ onOpenQris }) => {
  const { t, language } = useSettings();
  const copy = DASHBOARD_COPY[language];

  return (
    <section
      aria-labelledby="dashboard-qris"
      className="grid grid-cols-[auto_1fr] items-start gap-x-3 gap-y-3 border-y border-hairline py-5 sm:grid-cols-[auto_1fr_auto] sm:items-center sm:gap-x-5"
    >
      <QrCode className="mt-0.5 h-6 w-6 text-ink-muted sm:mt-0 sm:h-8 sm:w-8" aria-hidden="true" />
      <div>
        <h2 id="dashboard-qris" className="text-lg font-semibold leading-tight text-ink">{copy.qrisTitle}</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{copy.qrisDescription}</p>
      </div>
      <Button variant="outline" size="md" onClick={onOpenQris} className="col-start-2 justify-self-start gap-2 sm:col-start-auto">
        {t('dashQrisCta')}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Button>
    </section>
  );
};
