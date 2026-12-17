import React, { Suspense, useState, useEffect, useCallback } from 'react';
import { ActiveTab } from './types';
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { DashboardScreen } from './components/features/dashboard/DashboardScreen';
import { AnalyzerScreen } from './components/features/analyzer/AnalyzerScreen';
import { QuizScreen } from './components/features/quiz/QuizScreen';
import { SettingsProvider, useSettings } from './context/SettingsContext';

const QrisInspectorScreen = React.lazy(
  () => import('./components/features/qris/QrisInspectorScreen')
);

const getInitialTab = (): ActiveTab => {
  const path = window.location.pathname;
  const hash = window.location.hash;
  if (path === '/analyzer' || hash === '#/analyzer') return 'analyzer';
  if (path === '/qris' || hash === '#/qris') return 'qris';
  if (path === '/quiz' || hash === '#/quiz') return 'quiz';
  return 'dashboard';
};

export const AppContent: React.FC = () => {
  const { t } = useSettings();
  const [activeTab, setActiveTab] = useState<ActiveTab>(getInitialTab);
  const [pendingAnalyzerText, setPendingAnalyzerText] = useState<string | null>(null);

  useEffect(() => {
    const handlePopState = () => {
      setActiveTab(getInitialTab());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleNavigate = useCallback((tab: ActiveTab) => {
    setActiveTab(tab);
    const targetPath = tab === 'dashboard' ? '/' : `/${tab}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
    <div className="min-h-screen flex flex-col bg-canvas text-ink transition-colors duration-150">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-control focus:bg-brand focus:text-white focus:font-semibold"
      >
        {t('skipToContent')}
      </a>

      <Header activeTab={activeTab} onNavigate={handleNavigate} />

      <main
        id="main-content"
        className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10"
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
            <QrisInspectorScreen />
          </Suspense>
        )}
        {activeTab === 'quiz' && <QuizScreen onNavigate={handleNavigate} />}
      </main>

      <Footer onNavigate={handleNavigate} />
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
