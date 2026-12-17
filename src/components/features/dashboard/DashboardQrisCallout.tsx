import React from 'react';
import { useSettings } from '../../../context/SettingsContext';
import { Card } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { QrCode, ArrowRight } from 'lucide-react';

interface DashboardQrisCalloutProps {
  onOpenQris: () => void;
}

export const DashboardQrisCallout: React.FC<DashboardQrisCalloutProps> = ({ onOpenQris }) => {
  const { t } = useSettings();

  return (
    <section>
      <Card
        variant="surface"
        className="border-brand-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5"
      >
        <div className="flex items-start gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-control bg-brand-soft border border-brand-border flex items-center justify-center text-brand shrink-0 mt-0.5">
            <QrCode className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="space-y-1 min-w-0">
            <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-badge bg-brand-soft text-accent border border-brand-border">
              {t('dashQrisBadge')}
            </span>
            <h2 className="text-base sm:text-lg font-extrabold text-ink tracking-tight">
              {t('dashQrisTitle')}
            </h2>
            <p className="text-xs text-ink-muted leading-relaxed max-w-2xl">
              {t('dashQrisDesc')}
            </p>
          </div>
        </div>

        <Button
          variant="secondary"
          size="md"
          onClick={onOpenQris}
          className="shrink-0 w-full sm:w-auto"
        >
          <QrCode className="w-4 h-4 mr-1.5" aria-hidden="true" />
          <span>{t('dashQrisCta')}</span>
          <ArrowRight className="w-4 h-4 ml-1.5" aria-hidden="true" />
        </Button>
      </Card>
    </section>
  );
};
