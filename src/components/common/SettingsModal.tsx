import React, { useEffect, useRef, useState } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { clearExplanationCache } from '../../services/analyzer/geminiClient';
import { X, Sun, Moon, Globe, SlidersHorizontal, Sparkles, Trash2, CheckCircle2 } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const {
    language,
    setLanguage,
    theme,
    setTheme,
    reducedMotion,
    setReducedMotion,
    historyEnabled,
    setHistoryEnabled,
    t,
  } = useSettings();

  const modalRef = useRef<HTMLDivElement>(null);
  const [cacheCleared, setCacheCleared] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setCacheCleared(false);
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onClose]);

  const handleClearCache = () => {
    clearExplanationCache();
    setCacheCleared(true);
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center sm:items-start justify-center sm:justify-end sm:pt-20 sm:pr-8 p-4 bg-black/50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-dialog-title"
    >
      <div
        ref={modalRef}
        className="w-full max-w-sm rounded-modal bg-surface border border-hairline-strong shadow-popover p-5 space-y-5 animate-cg-modal-in max-h-[90vh] overflow-y-auto"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3 border-b border-hairline">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-control bg-brand-soft border border-brand-border flex items-center justify-center text-brand">
              <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
            </div>
            <h3 id="settings-dialog-title" className="text-sm font-bold text-ink">
              {t('settingsTitle')}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-control text-ink-muted hover:text-ink hover:bg-surface-elevated transition-colors focus-ring cursor-pointer"
            aria-label={t('close')}
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Section 1: Language */}
        <div className="space-y-2">
          <span className="text-xs font-bold text-ink-muted uppercase tracking-wider flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-ink-muted" aria-hidden="true" />
            <span>{t('languageLabel')}</span>
          </span>
          <div className="grid grid-cols-2 gap-2 p-1 rounded-control bg-surface-muted border border-hairline">
            <button
              type="button"
              onClick={() => setLanguage('id')}
              aria-pressed={language === 'id'}
              className={`min-h-[40px] flex items-center justify-center gap-1.5 py-2 px-3 rounded-badge text-xs font-semibold transition-colors cursor-pointer focus-ring ${
                language === 'id'
                  ? 'bg-brand text-white shadow-subtle'
                  : 'text-ink-muted hover:text-ink hover:bg-surface-elevated'
              }`}
            >
              <span>Bahasa Indonesia</span>
            </button>
            <button
              type="button"
              onClick={() => setLanguage('en')}
              aria-pressed={language === 'en'}
              className={`min-h-[40px] flex items-center justify-center gap-1.5 py-2 px-3 rounded-badge text-xs font-semibold transition-colors cursor-pointer focus-ring ${
                language === 'en'
                  ? 'bg-brand text-white shadow-subtle'
                  : 'text-ink-muted hover:text-ink hover:bg-surface-elevated'
              }`}
            >
              <span>English</span>
            </button>
          </div>
        </div>

        {/* Section 2: Theme */}
        <div className="space-y-2">
          <span className="text-xs font-bold text-ink-muted uppercase tracking-wider flex items-center gap-1.5">
            <Moon className="w-3.5 h-3.5 text-ink-muted" aria-hidden="true" />
            <span>{t('themeLabel')}</span>
          </span>
          <div className="grid grid-cols-2 gap-2 p-1 rounded-control bg-surface-muted border border-hairline">
            <button
              type="button"
              onClick={() => setTheme('dark')}
              aria-pressed={theme === 'dark'}
              className={`min-h-[40px] flex items-center justify-center gap-1.5 py-2 px-3 rounded-badge text-xs font-semibold transition-colors cursor-pointer focus-ring ${
                theme === 'dark'
                  ? 'bg-brand text-white shadow-subtle'
                  : 'text-ink-muted hover:text-ink hover:bg-surface-elevated'
              }`}
            >
              <Moon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('themeDark')}</span>
            </button>
            <button
              type="button"
              onClick={() => setTheme('light')}
              aria-pressed={theme === 'light'}
              className={`min-h-[40px] flex items-center justify-center gap-1.5 py-2 px-3 rounded-badge text-xs font-semibold transition-colors cursor-pointer focus-ring ${
                theme === 'light'
                  ? 'bg-brand text-white shadow-subtle'
                  : 'text-ink-muted hover:text-ink hover:bg-surface-elevated'
              }`}
            >
              <Sun className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('themeLight')}</span>
            </button>
          </div>
        </div>

        {/* Section 3: Motion Preference */}
        <div className="space-y-2">
          <span className="text-xs font-bold text-ink-muted uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-ink-muted" aria-hidden="true" />
            <span>{t('motionLabel')}</span>
          </span>
          <div className="grid grid-cols-2 gap-2 p-1 rounded-control bg-surface-muted border border-hairline">
            <button
              type="button"
              onClick={() => setReducedMotion(false)}
              aria-pressed={!reducedMotion}
              className={`min-h-[40px] flex items-center justify-center py-2 px-3 rounded-badge text-xs font-semibold transition-colors cursor-pointer focus-ring ${
                !reducedMotion
                  ? 'bg-brand text-white shadow-subtle'
                  : 'text-ink-muted hover:text-ink hover:bg-surface-elevated'
              }`}
            >
              {t('motionNormal')}
            </button>
            <button
              type="button"
              onClick={() => setReducedMotion(true)}
              aria-pressed={reducedMotion}
              className={`min-h-[40px] flex items-center justify-center py-2 px-3 rounded-badge text-xs font-semibold transition-colors cursor-pointer focus-ring ${
                reducedMotion
                  ? 'bg-brand text-white shadow-subtle'
                  : 'text-ink-muted hover:text-ink hover:bg-surface-elevated'
              }`}
            >
              {t('motionReduced')}
            </button>
          </div>
        </div>

        {/* Section 4: Local Scan History */}
        <div className="space-y-2">
          <span className="text-xs font-bold text-ink-muted uppercase tracking-wider block">
            {t('historyToggleLabel')}
          </span>
          <div className="grid grid-cols-2 gap-2 p-1 rounded-control bg-surface-muted border border-hairline">
            <button
              type="button"
              onClick={() => setHistoryEnabled(true)}
              aria-pressed={historyEnabled}
              className={`min-h-[40px] flex items-center justify-center py-2 px-3 rounded-badge text-xs font-semibold transition-colors cursor-pointer focus-ring ${
                historyEnabled
                  ? 'bg-brand text-white shadow-subtle'
                  : 'text-ink-muted hover:text-ink hover:bg-surface-elevated'
              }`}
            >
              {t('historyOn')}
            </button>
            <button
              type="button"
              onClick={() => setHistoryEnabled(false)}
              aria-pressed={!historyEnabled}
              className={`min-h-[40px] flex items-center justify-center py-2 px-3 rounded-badge text-xs font-semibold transition-colors cursor-pointer focus-ring ${
                !historyEnabled
                  ? 'bg-brand text-white shadow-subtle'
                  : 'text-ink-muted hover:text-ink hover:bg-surface-elevated'
              }`}
            >
              {t('historyOff')}
            </button>
          </div>
        </div>

        {/* Section 5: Clear AI Cache */}
        <div className="space-y-2 pt-1">
          <span className="text-xs font-bold text-ink-muted uppercase tracking-wider block">
            {t('cacheSectionLabel')}
          </span>
          <button
            type="button"
            onClick={handleClearCache}
            className="w-full min-h-[40px] flex items-center justify-center gap-2 px-3 py-2 rounded-control border border-hairline-strong bg-surface-muted hover:bg-surface-elevated text-xs font-semibold text-ink-secondary hover:text-ink transition-colors focus-ring cursor-pointer"
          >
            {cacheCleared ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-risk-low" aria-hidden="true" />
                <span className="text-risk-low-ink">{t('cacheClearedMsg')}</span>
              </>
            ) : (
              <>
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t('clearCacheBtn')}</span>
              </>
            )}
          </button>
        </div>

        <div className="pt-2 border-t border-hairline text-center">
          <p className="text-[11px] text-ink-subtle">{t('settingsSavedNote')}</p>
        </div>
      </div>
    </div>
  );
};
