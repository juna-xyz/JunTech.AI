import React, { useEffect } from 'react';
import { ActiveTab } from '../../types';
import { ShieldCheck, Search, QrCode, HelpCircle, Menu, X, Settings, Sun, Moon } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { SettingsModal } from './SettingsModal';

interface HeaderProps {
  activeTab: ActiveTab;
  onNavigate: (tab: ActiveTab) => void;
}

export const Header: React.FC<HeaderProps> = ({ activeTab, onNavigate }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const { t, language, setLanguage, theme, setTheme, isSettingsOpen, setIsSettingsOpen } = useSettings();

  const navItems: { tab: ActiveTab; label: string; icon: React.ReactNode }[] = [
    { tab: 'dashboard', label: t('navHome'), icon: <ShieldCheck className="w-4 h-4" aria-hidden="true" /> },
    { tab: 'analyzer', label: t('navAnalyzer'), icon: <Search className="w-4 h-4" aria-hidden="true" /> },
    { tab: 'qris', label: t('navQris'), icon: <QrCode className="w-4 h-4" aria-hidden="true" /> },
    { tab: 'quiz', label: t('navQuiz'), icon: <HelpCircle className="w-4 h-4" aria-hidden="true" /> },
  ];

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [mobileMenuOpen]);

  const handleNavClick = (tab: ActiveTab) => {
    onNavigate(tab);
    setMobileMenuOpen(false);
  };

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const themeToggleLabel =
    theme === 'dark' ? t('themeToggleToLight') : t('themeToggleToDark');

  return (
    <>
      <header className="sticky top-0 z-40 bg-surface border-b border-hairline transition-colors duration-150">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-2 sm:gap-3">
            {/* Brand Button */}
            <button
              type="button"
              onClick={() => handleNavClick('dashboard')}
              className="min-w-0 shrink flex items-center gap-2 sm:gap-3 text-left cursor-pointer group focus-ring rounded-control pr-1 sm:pr-2 py-1"
            >
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-control bg-brand-soft border border-brand-border flex items-center justify-center text-brand group-hover:border-brand transition-colors shrink-0">
                <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-base sm:text-lg text-ink tracking-tight whitespace-nowrap">
                    JunTech<span className="text-brand">.AI</span>
                  </span>
                  <span className="hidden sm:inline-flex text-[10px] font-semibold tracking-wide px-2 py-0.5 rounded-badge bg-surface-muted text-ink-muted border border-hairline whitespace-nowrap">
                    {t('categoryBadge')}
                  </span>
                </div>
                <p className="text-[10px] sm:text-[11px] text-ink-muted -mt-0.5 font-medium truncate">
                  {t('tagline')}
                </p>
              </div>
            </button>

            {/* Desktop Navigation & Command Actions */}
            <div className="hidden md:flex items-center gap-2">
              <nav aria-label="Main navigation" className="flex items-center gap-1 p-1 rounded-control bg-surface-muted border border-hairline">
                {navItems.map((item) => {
                  const isActive = activeTab === item.tab;
                  return (
                    <button
                      key={item.tab}
                      type="button"
                      onClick={() => handleNavClick(item.tab)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`inline-flex items-center gap-1.5 px-2.5 lg:px-3.5 py-2 rounded-badge text-xs sm:text-sm font-medium whitespace-nowrap transition-colors duration-150 focus-ring cursor-pointer ${
                        isActive
                          ? 'bg-brand text-white font-semibold shadow-subtle border border-transparent'
                          : 'text-ink-muted hover:text-ink hover:bg-surface-elevated border border-transparent'
                      }`}
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>

              <div className="h-5 w-px bg-hairline mx-1" aria-hidden="true" />

              {/* Quick ID | EN Toggle Pill */}
              <div
                className="inline-flex items-center p-0.5 rounded-control bg-surface-muted border border-hairline"
                role="group"
                aria-label={t('languageLabel')}
              >
                <button
                  type="button"
                  onClick={() => setLanguage('id')}
                  aria-pressed={language === 'id'}
                  className={`px-2.5 py-1.5 rounded-badge text-xs font-semibold transition-colors cursor-pointer focus-ring ${
                    language === 'id'
                      ? 'bg-surface text-ink border border-hairline-strong shadow-subtle'
                      : 'text-ink-muted hover:text-ink border border-transparent'
                  }`}
                >
                  ID
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  aria-pressed={language === 'en'}
                  className={`px-2.5 py-1.5 rounded-badge text-xs font-semibold transition-colors cursor-pointer focus-ring ${
                    language === 'en'
                      ? 'bg-surface text-ink border border-hairline-strong shadow-subtle'
                      : 'text-ink-muted hover:text-ink border border-transparent'
                  }`}
                >
                  EN
                </button>
              </div>

              {/* Quick Dual-Theme Toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-control text-ink-muted hover:text-ink hover:bg-surface-elevated border border-hairline transition-colors focus-ring cursor-pointer"
                aria-label={themeToggleLabel}
                title={themeToggleLabel}
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Moon className="w-4 h-4" aria-hidden="true" />
                )}
              </button>

              {/* Settings Trigger */}
              <button
                type="button"
                onClick={() => setIsSettingsOpen(true)}
                className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-control text-ink-muted hover:text-ink hover:bg-surface-elevated border border-hairline transition-colors focus-ring cursor-pointer"
                aria-label={t('settingsTitle')}
                title={t('settingsTitle')}
              >
                <Settings className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Mobile Controls */}
            <div className="md:hidden flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setLanguage(language === 'id' ? 'en' : 'id')}
                className="min-w-[36px] min-h-[36px] px-1.5 rounded-control bg-surface-muted border border-hairline text-xs font-bold text-ink focus-ring cursor-pointer"
                aria-label={t('languageLabel')}
              >
                {language.toUpperCase()}
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-control text-ink-muted hover:text-ink hover:bg-surface-elevated border border-hairline focus-ring cursor-pointer"
                aria-label={themeToggleLabel}
                title={themeToggleLabel}
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Moon className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setIsSettingsOpen(true)}
                className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-control text-ink-muted hover:text-ink hover:bg-surface-elevated border border-hairline focus-ring cursor-pointer"
                aria-label={t('settingsTitle')}
              >
                <Settings className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-nav-drawer"
                className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-control text-ink-muted hover:text-ink hover:bg-surface-elevated border border-hairline focus-ring cursor-pointer"
                aria-label="Toggle navigation menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <nav
            id="mobile-nav-drawer"
            aria-label="Mobile navigation"
            className="md:hidden border-t border-hairline bg-surface px-4 pt-2 pb-4 space-y-1.5 animate-cg-fade-up"
          >
            {navItems.map((item) => {
              const isActive = activeTab === item.tab;
              return (
                <button
                  key={item.tab}
                  type="button"
                  onClick={() => handleNavClick(item.tab)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full min-h-[44px] flex items-center gap-2.5 px-3.5 py-2.5 rounded-control text-sm font-medium transition-colors focus-ring cursor-pointer ${
                    isActive
                      ? 'bg-brand text-white font-semibold'
                      : 'text-ink-muted hover:bg-surface-elevated hover:text-ink'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        )}
      </header>

      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
    </>
  );
};
