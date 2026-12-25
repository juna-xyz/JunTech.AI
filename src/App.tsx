import React, { Suspense, useState, useEffect, useCallback, useRef } from 'react';
import { ActiveTab } from './types';
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { ScreenErrorBoundary } from './components/common/ScreenErrorBoundary';
import { DashboardScreen } from './components/features/dashboard/DashboardScreen';
import { AnalyzerScreen } from './components/features/analyzer/AnalyzerScreen';
import { QuizScreen } from './components/features/quiz/QuizScreen';
import { SettingsProvider, useSettings } from './context/SettingsContext';

const QrisInspectorScreen = React.lazy(
  () => import('./components/features/qris/QrisInspectorScreen')
);
const BlueprintScreen = React.lazy(
  () => import('./components/features/blueprint/BlueprintScreen')
);

const getInitialTab = (): ActiveTab => {
  const path = window.location.pathname;
  const hash = window.location.hash;
  if (path === '/analyzer' || hash === '#/analyzer') return 'analyzer';
  if (path === '/qris' || hash === '#/qris') return 'qris';
  if (path === '/quiz' || hash === '#/quiz') return 'quiz';
  if (path === '/blueprint' || hash === '#/blueprint') return 'blueprint';
  return 'dashboard';
};

export const AppContent: React.FC = () => {
  const { t } = useSettings();
  const [activeTab, setActiveTab] = useState<ActiveTab>(getInitialTab);
  const [pendingAnalyzerText, setPendingAnalyzerText] = useState<string | null>(null);
  const mainRef = useRef<HTMLElement>(null);
  const focusMainOnNavigation = useRef(false);

  useEffect(() => {
    const handlePopState = () => {
      focusMainOnNavigation.current = true;
      setActiveTab(getInitialTab());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (focusMainOnNavigation.current) {
      mainRef.current?.focus({ preventScroll: true });
      focusMainOnNavigation.current = false;
    }
  }, [activeTab]);

  const handleNavigate = useCallback((tab: ActiveTab) => {
    focusMainOnNavigation.current = tab !== getInitialTab();
    setActiveTab(tab);
    const targetPath = tab === 'dashboard' ? '/' : `/${tab}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
    window.scrollTo({ top: 0 });
  }, []);

  const handleOpenInAnalyzer = useCallback(
    (text: string) => {
      setPendingAnalyzerText(text);
      handleNavigate('analyzer');
    },
    [handleNavigate]
  );

  const handleConsumeInitialText = useCallback(() => {
    setPendingAnalyzerText(null);
  }, []);

  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-control focus:bg-cta focus:text-cta-ink focus:font-semibold"
      >
        {t('skipToContent')}
      </a>

      <Header activeTab={activeTab} onNavigate={handleNavigate} />

      <main
        id="main-content"
        ref={mainRef}
        tabIndex={-1}
        className="mx-auto w-full max-w-7xl flex-1 px-4 pb-12 pt-8 focus:outline-none sm:px-6 sm:pb-20 sm:pt-12 lg:px-8"
      >
        {activeTab === 'dashboard' && (
          <DashboardScreen
            onNavigate={handleNavigate}
            onOpenInAnalyzer={handleOpenInAnalyzer}
          />
        )}
        {activeTab === 'analyzer' && (
          <AnalyzerScreen
            initialText={pendingAnalyzerText}
            onConsumeInitialText={handleConsumeInitialText}
          />
        )}
        {activeTab === 'qris' && (
          <Suspense
            fallback={
              <div className="space-y-4 py-6" aria-busy="true">
                <div className="h-7 w-64 rounded-badge bg-surface-muted animate-pulse" />
                <div className="h-4 w-96 max-w-full rounded-badge bg-surface-muted animate-pulse" />
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
                  <div className="lg:col-span-5 h-72 rounded-card bg-surface-muted animate-pulse" />
                  <div className="lg:col-span-7 h-72 rounded-card bg-surface-muted animate-pulse" />
                </div>
                <p className="text-xs text-ink-muted">{t('qrisLoadingFallback')}</p>
              </div>
            }
          >
            <ScreenErrorBoundary>
              <QrisInspectorScreen />
            </ScreenErrorBoundary>
          </Suspense>
        )}
        {activeTab === 'quiz' && <QuizScreen onNavigate={handleNavigate} />}
        {activeTab === 'blueprint' && (
          <Suspense
            fallback={
              <div className="space-y-4 py-6" aria-busy="true">
                <div className="h-7 w-64 rounded-badge bg-surface-elevated animate-pulse" />
                <div className="h-72 rounded-card bg-surface-elevated animate-pulse" />
                <p className="text-sm text-ink-muted">{t('bpLoadingFallback')}</p>
              </div>
            }
          >
            <ScreenErrorBoundary>
              <BlueprintScreen />
            </ScreenErrorBoundary>
          </Suspense>
        )}
      </main>

      <Footer />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <SettingsProvider>
      <AppContent />
    </SettingsProvider>
  );
};

export default App;
