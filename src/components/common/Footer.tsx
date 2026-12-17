import React from 'react';
import { ActiveTab } from '../../types';
import { ShieldAlert, ShieldCheck, ExternalLink } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';

interface FooterProps {
  onNavigate: (tab: ActiveTab) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const { t } = useSettings();

  return (
    <footer className="border-t border-hairline bg-surface mt-16 transition-colors duration-150">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {/* Brand Info */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-brand shrink-0" aria-hidden="true" />
              <span className="font-bold text-base text-ink">
                JunTech<span className="text-brand">.AI</span>
              </span>
              <span className="text-[10px] font-semibold tracking-wide px-2 py-0.5 rounded-badge bg-surface-muted text-ink-muted border border-hairline">
                {t('categoryBadge')}
              </span>
            </div>
            <p className="text-xs text-ink-muted leading-relaxed">
              {t('footerDesc')}
            </p>
            <div className="flex items-center gap-2 flex-wrap pt-0.5">
              <p className="text-xs font-semibold text-accent">{t('tagline')}</p>
              <span className="text-[10px] font-medium px-2 py-0.5 rounded-badge bg-surface-muted text-ink-muted border border-hairline">
                {t('footerJunSpaceBadge')}
              </span>
            </div>
          </div>

          {/* Feature Navigation */}
          <div>
            <h4 className="text-xs font-bold text-ink uppercase tracking-wider mb-3">
              {t('footerNavTitle')}
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  className="text-ink-muted hover:text-accent transition-colors cursor-pointer text-left focus-ring rounded"
                >
                  {t('footerNavHome')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('analyzer')}
                  className="text-ink-muted hover:text-accent transition-colors cursor-pointer text-left focus-ring rounded"
                >
                  {t('footerNavAnalyzer')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('qris')}
                  className="text-ink-muted hover:text-accent transition-colors cursor-pointer text-left focus-ring rounded"
                >
                  {t('footerNavQris')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('quiz')}
                  className="text-ink-muted hover:text-accent transition-colors cursor-pointer text-left focus-ring rounded"
                >
                  {t('footerNavQuiz')}
                </button>
              </li>
            </ul>
          </div>

          {/* Official Hotline & Reporting */}
          <div>
            <h4 className="text-xs font-bold text-ink uppercase tracking-wider mb-3">
              {t('footerHotlineTitle')}
            </h4>
            <ul className="space-y-2 text-xs text-ink-muted">
              <li>
                <a
                  href="https://aduankonten.id"
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1 hover:text-accent transition-colors focus-ring rounded"
                >
                  <span>AduanKonten.id (Komdigi)</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href="https://patrolisiber.id"
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1 hover:text-accent transition-colors focus-ring rounded"
                >
                  <span>PatroliSiber.id (Bareskrim Polri)</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </li>
              <li className="text-[11px] text-ink-subtle pt-1 leading-relaxed">
                {t('footerEmergency')}
              </li>
            </ul>
          </div>
        </div>

        {/* Disclaimer Bar */}
        <div className="pt-6 border-t border-hairline flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-2 text-[11px] text-ink-muted">
            <ShieldAlert className="w-4 h-4 text-risk-medium shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
            <span>{t('footerDisclaimer')}</span>
          </div>
          <p className="text-[11px] text-ink-subtle shrink-0">
            &copy; {new Date().getFullYear()} {t('footerCopyright')}
          </p>
        </div>
      </div>
    </footer>
  );
};
