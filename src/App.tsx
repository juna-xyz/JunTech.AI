import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import type { AppPath, BlueprintState } from './types';
import { EngravedBackground } from './components/common/EngravedBackground';
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { ScreenErrorBoundary } from './components/common/ScreenErrorBoundary';
import { ScreenSkeleton } from './components/common/ScreenSkeleton';
import { TerminalBackdrop } from './components/common/TerminalBackdrop';
import { HomeHubScreen } from './components/features/home/HomeHubScreen';
import { SettingsProvider, useSettings } from './context/SettingsContext';
import { saveDraft } from './services/blueprint/storage';
import { ROUTES, resolvePath } from './services/routes';

const BlueprintScreen = React.lazy(
  () => import('./components/features/blueprint/BlueprintScreen')
);
const CySecScreen = React.lazy(() => import('./components/features/cysec/CySecScreen'));
const NetworkScreen = React.lazy(() => import('./components/features/network/NetworkScreen'));

const getCurrentPath = () => resolvePath(window.location.pathname, window.location.hash);

export const AppContent: React.FC = () => {
  const { t } = useSettings();
  const [path, setPath] = useState<AppPath>(getCurrentPath);
  const [newProject, setNewProject] = useState<BlueprintState | null>(null);
  const route = ROUTES[path];
  const mainRef = useRef<HTMLElement>(null);
  const focusMainOnNavigation = useRef(false);

  useEffect(() => {
    const handlePopState = () => {
      focusMainOnNavigation.current = true;
      setPath(getCurrentPath());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    // An old link such as /qris or #/qris opens the right screen, then shows its current address.
    const { pathname, hash, search } = window.location;
    if (pathname !== path || hash.startsWith('#/')) {
      window.history.replaceState(null, '', path + search);
    }
    if (focusMainOnNavigation.current) {
      mainRef.current?.focus({ preventScroll: true });
      focusMainOnNavigation.current = false;
    }
  }, [path]);

  const handleNavigate = useCallback((next: AppPath) => {
    focusMainOnNavigation.current = true;
    if (window.location.pathname !== next) {
      window.history.pushState(null, '', next);
    }
    setPath(next);
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <div className="relative isolate flex min-h-dvh flex-col bg-canvas text-ink">
      <EngravedBackground tab={route.tab} />
      <TerminalBackdrop tab={route.tab} />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-control focus:bg-cta focus:text-cta-ink focus:font-semibold"
      >
        {t('skipToContent')}
      </a>

      <Header activeTab={route.tab} onNavigate={handleNavigate} />

      <main
        id="main-content"
        ref={mainRef}
        tabIndex={-1}
        className={
          route.tab === 'home'
            ? 'w-full flex-1 focus:outline-none'
            : 'mx-auto w-full max-w-7xl flex-1 px-4 pb-12 pt-6 focus:outline-none sm:px-6 sm:pb-20 sm:pt-8 lg:px-8'
        }
      >
        {/* The key clears a crashed screen's error once the visitor opens another one. */}
        <ScreenErrorBoundary key={route.tab}>
          <Suspense fallback={<ScreenSkeleton label={t('screenLoading')} />}>
            {route.tab === 'home' && (
              <HomeHubScreen
                onNavigate={handleNavigate}
                onStartBlueprint={(project) => {
                  // Saved first, so the idea survives when the next page cannot load.
                  saveDraft(project);
                  setNewProject(project);
                  handleNavigate('/blueprint');
                }}
              />
            )}
            {route.tab === 'blueprint' && (
              <BlueprintScreen
                initialProject={newProject}
                onConsumeInitialProject={() => setNewProject(null)}
              />
            )}
            {route.tab === 'cysec' && <CySecScreen sub={route.sub} onNavigate={handleNavigate} />}
            {route.tab === 'network' && <NetworkScreen sub={route.sub} onNavigate={handleNavigate} />}
          </Suspense>
        </ScreenErrorBoundary>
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
