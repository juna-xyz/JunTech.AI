import React, { useState } from 'react';
import { Check } from 'lucide-react';
import type { AppPath } from '../../../types';
import { useSettings } from '../../../context/SettingsContext';
import { SCAM_MESSAGE } from '../../../services/home/hubDemos';
import { AppLink } from '../../ui/AppLink';
import { PanelHeader } from './HubPanel';

const SIGN_COUNT = SCAM_MESSAGE.filter((part) => part.reason).length;

interface HubCysecPanelProps {
  onNavigate: (path: AppPath) => void;
}

export const HubCysecPanel: React.FC<HubCysecPanelProps> = ({ onNavigate }) => {
  const { t, language } = useSettings();
  const [tapped, setTapped] = useState<string[]>([]);

  const latest = SCAM_MESSAGE.find((part) => part.id === tapped[tapped.length - 1]);
  const found = SCAM_MESSAGE.filter((part) => part.reason && tapped.includes(part.id)).length;
  const isDone = found === SIGN_COUNT;

  return (
    <section className="flex flex-col gap-6 rounded-card border border-hairline-strong bg-surface-elevated p-5 sm:p-7">
      <PanelHeader
        title={t('navCysec')}
        description={t('hubCysecDesc')}
        cta={t('hubCysecCta')}
        path="/cysec"
        onNavigate={onNavigate}
      />

      <div className="flex flex-1 flex-col">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 text-sm">
          <p className="font-semibold text-ink">{t('hubCysecTask')}</p>
          <p className="tabular-nums text-ink-secondary">
            {t('hubCysecFound').replace('{found}', String(found)).replace('{total}', String(SIGN_COUNT))}
          </p>
        </div>

        <div className="mt-3 rounded-card rounded-bl-[4px] border border-hairline-strong bg-surface px-4 pb-2 pt-3">
          <p className="text-xs text-ink-muted">{t('hubCysecSender')}</p>
          <div className="-mx-1 flex flex-wrap">
            {SCAM_MESSAGE.map((part) => {
              const isTapped = tapped.includes(part.id);
              const isSign = isTapped && part.reason;
              return (
                <button
                  key={part.id}
                  type="button"
                  aria-pressed={isTapped}
                  onClick={() => setTapped((current) => [...current.filter((id) => id !== part.id), part.id])}
                  className="pressable group min-h-11 px-1 text-left text-lg text-ink"
                >
                  <span
                    className={`rounded-[4px] py-0.5 underline decoration-dotted decoration-1 underline-offset-[6px] ${
                      isSign
                        ? 'bg-trigger-crit-bg px-1 font-semibold text-trigger-crit-ink decoration-transparent'
                        : isTapped
                          ? 'text-ink-muted decoration-transparent'
                          : 'decoration-control-line group-hover:decoration-ink'
                    }`}
                  >
                    {part.text[language]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Reserves room for the longest explanation, so the panel does not grow while playing. */}
        <div role="status" className="mt-4 min-h-[5.25rem] text-sm leading-relaxed text-ink-secondary">
          {latest && <p>{latest.reason ? latest.reason[language] : t('hubCysecHarmless')}</p>}
          {isDone && (
            <p className="mt-2 flex items-center gap-2 font-semibold text-risk-low-ink">
              <Check className="size-4 shrink-0" aria-hidden="true" />
              {t('hubCysecDone')}
            </p>
          )}
        </div>
        <AppLink
          to="/cysec/analyzer"
          onNavigate={onNavigate}
          className="pressable mt-auto inline-flex min-h-11 items-center justify-center rounded-control bg-cta px-4 text-center text-sm font-semibold text-cta-ink hover:bg-cta-hover"
        >
          {t('hubCysecCheck')}
        </AppLink>
      </div>
    </section>
  );
};
