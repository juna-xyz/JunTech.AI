import React from 'react';
import { Moon, Settings, ShieldCheck, Sun } from 'lucide-react';
import type { ActiveTab } from '../../types';
import { useSettings } from '../../context/SettingsContext';
import { SettingsModal } from './SettingsModal';

interface HeaderProps {
  activeTab: ActiveTab;
  onNavigate: (tab: ActiveTab) => void;
}

const controlClass =
  'inline-flex h-11 min-w-11 items-center justify-center rounded-control text-ink-muted transition-colors hover:bg-surface-elevated hover:text-ink';

export const Header: React.FC<HeaderProps> = ({ activeTab, onNavigate }) => {
  const { t, language, setLanguage, theme, setTheme, isSettingsOpen, setIsSettingsOpen } =
    useSettings();

  const navItems = [
    { tab: 'dashboard', path: '/', label: t('navHome') },
    { tab: 'analyzer', path: '/analyzer', label: t('navAnalyzer') },
    { tab: 'qris', path: '/qris', label: t('navQris') },
    { tab: 'quiz', path: '/quiz', label: t('navQuiz') },
    { tab: 'blueprint', path: '/blueprint', label: t('navBlueprint') },
  ] as const;

  const navigate = (event: React.MouseEvent<HTMLAnchorElement>, tab: ActiveTab) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    onNavigate(tab);
  };
  const themeLabel = t(theme === 'dark' ? 'themeToggleToLight' : 'themeToggleToDark');
  const nextLanguage = language === 'id' ? 'en' : 'id';
  const languageLabel = language === 'id' ? 'Switch to English' : 'Ganti ke Bahasa Indonesia';

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-hairline bg-canvas">
        <div className="mx-auto grid w-full max-w-7xl grid-cols-[1fr_auto] items-center px-4 sm:px-6 md:grid-cols-[1fr_auto_1fr] lg:px-8">
          <a
            href="/"
            onClick={(event) => navigate(event, 'dashboard')}
            className="col-start-1 row-start-1 inline-flex min-h-14 min-w-0 items-center justify-self-start gap-2.5 rounded-control font-bold tracking-tight text-ink sm:min-h-16"
            aria-label={`JunTech.AI · ${t('navHome')}`}
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-cta text-cta-ink">
              <ShieldCheck className="size-[18px]" aria-hidden="true" />
            </span>
            <span className="text-[17px] sm:text-lg">JunTech<span className="text-accent">.AI</span></span>
          </a>

          <nav
            aria-label={t('footerNavTitle')}
            className="col-span-2 row-start-2 flex justify-between gap-2 border-t border-hairline md:col-span-1 md:col-start-2 md:row-start-1 md:h-full md:justify-center md:gap-5 md:border-t-0 lg:gap-8"
          >
            {navItems.map(({ tab, path, label }) => (
              <a
                key={tab}
                href={path}
                onClick={(event) => navigate(event, tab)}
                aria-current={activeTab === tab ? 'page' : undefined}
                className="site-nav-link relative inline-flex min-h-11 items-center justify-center text-center text-xs font-semibold text-ink-muted transition-colors hover:text-ink aria-[current=page]:text-accent sm:text-sm"
              >
                {label}
              </a>
            ))}
          </nav>

          <div className="col-start-2 row-start-1 flex items-center justify-end md:col-start-3">
            <button
              type="button"
              onClick={() => setLanguage(nextLanguage)}
              className={`${controlClass} text-xs font-bold`}
              aria-label={languageLabel}
              title={languageLabel}
            >
              {language.toUpperCase()}
            </button>
            <button
              type="button"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className={controlClass}
              aria-label={themeLabel}
              title={themeLabel}
            >
              {theme === 'dark'
                ? <Sun className="size-[18px]" aria-hidden="true" />
                : <Moon className="size-[18px]" aria-hidden="true" />}
            </button>
            <button
              type="button"
              onClick={() => setIsSettingsOpen(true)}
              className={controlClass}
              aria-haspopup="dialog"
              aria-label={t('settingsTitle')}
              title={t('settingsTitle')}
            >
              <Settings className="size-[18px]" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>
      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
    </>
  );
};
