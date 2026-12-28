import React, { Suspense, useState } from 'react';
import type { AppPath, CySecTab } from '../../../types';
import { useSettings } from '../../../context/SettingsContext';
import { ScreenErrorBoundary } from '../../common/ScreenErrorBoundary';
import { ScreenSkeleton } from '../../common/ScreenSkeleton';
import { SubNav } from '../../common/SubNav';
import { AnalyzerScreen } from '../analyzer/AnalyzerScreen';
import { DashboardScreen } from '../dashboard/DashboardScreen';
import { QuizScreen } from '../quiz/QuizScreen';

// Kept out of the CySec chunk because the QR decoder is large and most visits never need it.
const QrisInspectorScreen = React.lazy(() => import('../qris/QrisInspectorScreen'));

const TAB_PATHS: Record<CySecTab, AppPath> = {
  overview: '/cysec',
  analyzer: '/cysec/analyzer',
  qris: '/cysec/qris',
  quiz: '/cysec/quiz',
};

interface CySecScreenProps {
  sub: CySecTab;
  onNavigate: (path: AppPath) => void;
}

const CySecScreen: React.FC<CySecScreenProps> = ({ sub, onNavigate }) => {
  const { t } = useSettings();
  const [pendingAnalyzerText, setPendingAnalyzerText] = useState<string | null>(null);
  const openTab = (tab: CySecTab) => onNavigate(TAB_PATHS[tab]);

  return (
    <div className="space-y-8 sm:space-y-10">
      <SubNav
        label={t('cysecNavLabel')}
        current={TAB_PATHS[sub]}
        onNavigate={onNavigate}
        items={[
          { path: TAB_PATHS.overview, label: t('cysecTabOverview') },
          { path: TAB_PATHS.analyzer, label: t('navAnalyzer') },
          { path: TAB_PATHS.qris, label: t('navQris') },
          { path: TAB_PATHS.quiz, label: t('navQuiz') },
        ]}
      />

      {sub === 'overview' && (
        <DashboardScreen
          onNavigate={openTab}
          onOpenInAnalyzer={(text) => {
            setPendingAnalyzerText(text);
            openTab('analyzer');
          }}
        />
      )}
      {sub === 'analyzer' && (
        <AnalyzerScreen
          initialText={pendingAnalyzerText}
          onConsumeInitialText={() => setPendingAnalyzerText(null)}
        />
      )}
      {sub === 'qris' && (
        <ScreenErrorBoundary>
          <Suspense fallback={<ScreenSkeleton label={t('qrisLoadingFallback')} />}>
            <QrisInspectorScreen />
          </Suspense>
        </ScreenErrorBoundary>
      )}
      {sub === 'quiz' && <QuizScreen onNavigate={openTab} />}
    </div>
  );
};

export default CySecScreen;
