import React from 'react';
import { useSettings } from '../../context/SettingsContext';
import { Button } from '../ui/Button';

const ScreenErrorFallback: React.FC = () => {
  const { t } = useSettings();
  return (
    <div role="alert" className="max-w-xl space-y-4 py-6">
      <h1 className="text-2xl font-bold tracking-tight text-ink">{t('screenErrorTitle')}</h1>
      <p className="text-base leading-relaxed text-ink-muted">{t('screenErrorBody')}</p>
      {/* React.lazy remembers a failed download, so only a reload can fetch the screen again */}
      <Button onClick={() => window.location.reload()}>{t('screenErrorReload')}</Button>
    </div>
  );
};

interface ScreenErrorBoundaryState {
  hasError: boolean;
}

/** Keeps the header and navigation usable when a lazy screen cannot load or crashes. */
export class ScreenErrorBoundary extends React.Component<React.PropsWithChildren, ScreenErrorBoundaryState> {
  state: ScreenErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ScreenErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    return this.state.hasError ? <ScreenErrorFallback /> : this.props.children;
  }
}
