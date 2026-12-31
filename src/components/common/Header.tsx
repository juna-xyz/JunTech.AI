import React from 'react';
import { Moon, Sun } from 'lucide-react';
import type { ActiveTab, AppPath } from '../../types';
import { useSettings } from '../../context/SettingsContext';
import { AppLink } from '../ui/AppLink';
import { BrandMark } from './BrandMark';
import { SettingsFaders } from './SettingsFaders';
import { SettingsModal } from './SettingsModal';

interface HeaderProps {
  activeTab: ActiveTab;
  onNavigate: (path: AppPath) => void;
}

const controlClass =
  'pressable inline-flex h-11 min-w-11 items-center justify-center rounded-full text-ink-muted hover:bg-surface-elevated hover:text-ink';

export const Header: React.FC<HeaderProps> = ({ activeTab, onNavigate }) => {
  const { t, language, setLanguage, theme, setTheme, isSettingsOpen, setIsSettingsOpen } =
    useSettings();

  const navItems = [
    { tab: 'home', path: '/', label: t('navHome') },
    { tab: 'blueprint', path: '/blueprint', label: t('navBlueprint') },
    { tab: 'cysec', path: '/cysec', label: t('navCysec') },
    { tab: 'network', path: '/network', label: t('navNetwork') },
  ] as const;

  const themeLabel = t(theme === 'dark' ? 'themeToggleToLight' : 'themeToggleToDark');
  const nextLanguage = language === 'id' ? 'en' : 'id';
  const languageLabel = language === 'id' ? 'Switch to English' : 'Ganti ke Bahasa Indonesia';

  return (
    <>
      {/* On a small phone held sideways, a sticky two-row header would cover a third of the page. */}
      <header className="pointer-events-none sticky top-0 z-40 px-3 pt-3 sm:px-6 [@media(max-width:767px)_and_(max-height:480px)]:relative">
        <div className="site-header pointer-events-auto mx-auto grid w-full max-w-5xl grid-cols-[1fr_auto] items-center rounded-card border border-hairline-strong bg-surface px-2 shadow-card md:h-14 md:grid-cols-[1fr_auto_1fr] md:rounded-full">
          <AppLink
            to="/"
            onNavigate={onNavigate}
            className="col-start-1 row-start-1 inline-flex min-h-12 min-w-0 items-center gap-2 justify-self-start rounded-full px-2 font-bold tracking-tight text-ink md:min-h-11"
            aria-label={`JunTech.AI · ${t('navHome')}`}
          >
            <BrandMark className="size-6 shrink-0 text-ink" />
            <span className="text-[17px]">JunTech<span className="text-ink-muted">.AI</span></span>
          </AppLink>

          <nav
            aria-label={t('footerNavTitle')}
            className="col-span-2 row-start-2 grid grid-cols-4 gap-1 border-t border-hairline py-1 md:col-span-1 md:col-start-2 md:row-start-1 md:flex md:border-t-0 md:py-0"
          >
            {navItems.map(({ tab, path, label }) => (
              <AppLink
                key={tab}
                to={path}
                onNavigate={onNavigate}
                aria-current={activeTab === tab ? 'page' : undefined}
                className="pressable inline-flex min-h-11 items-center justify-center rounded-control px-1 text-sm font-semibold text-ink-muted hover:text-ink aria-[current=page]:bg-accent-soft aria-[current=page]:text-accent md:rounded-full md:px-4"
              >
                {label}
              </AppLink>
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
              className="fader-button pressable ml-1 inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-hairline-strong bg-surface-muted text-sm font-semibold text-ink-secondary hover:border-accent-border hover:bg-accent-soft hover:text-ink lg:-mr-0.5 lg:pl-3 lg:pr-4"
              aria-haspopup="dialog"
              aria-label={t('settingsTitle')}
              title={t('settingsTitle')}
            >
              <SettingsFaders />
              <span className="hidden lg:inline">{t('settingsShort')}</span>
            </button>
          </div>
        </div>
      </header>
      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
    </>
  );
};
