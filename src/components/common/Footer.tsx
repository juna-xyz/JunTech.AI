import React from 'react';
import { ExternalLink } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { BrandMark } from './BrandMark';

const reportingLinks = [
  { url: 'https://aduankonten.id', label: 'AduanKonten.id (Komdigi)' },
  { url: 'https://patrolisiber.id', label: 'PatroliSiber.id (Bareskrim Polri)' },
];

export const Footer: React.FC = () => {
  const { t } = useSettings();

  return (
    <footer className="border-t border-hairline bg-surface-muted">
      <div className="mx-auto w-full max-w-7xl px-4 pb-6 pt-9 sm:px-6 lg:px-8">
        <div className="grid gap-7 sm:grid-cols-2 sm:gap-12">
          <div className="space-y-3">
            <div className="flex items-center gap-2 font-bold tracking-tight">
              <BrandMark className="size-[22px] text-ink-muted" />
              JunTech.AI
            </div>
            <p className="max-w-md text-sm leading-relaxed text-ink-muted">{t('footerDisclaimer')}</p>
          </div>
          <div className="space-y-2">
            <h2 className="text-sm font-semibold text-ink">{t('footerHotlineTitle')}</h2>
            <ul className="flex flex-wrap gap-x-5">
              {reportingLinks.map(({ url, label }) => (
                <li key={url}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-1.5 text-sm text-accent underline decoration-transparent transition-colors hover:decoration-current"
                  >
                    {label}
                    <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
            <p className="text-sm text-ink-muted">{t('footerEmergency')}</p>
          </div>
        </div>
        <div className="mt-7 flex flex-wrap justify-between gap-x-8 gap-y-2 border-t border-hairline pt-5 text-xs text-ink-muted">
          <p>&copy; {new Date().getFullYear()} {t('footerCopyright')}</p>
          <p>{t('footerJunSpaceBadge')}</p>
        </div>
      </div>
    </footer>
  );
};
