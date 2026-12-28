import React from 'react';

export const ScreenSkeleton: React.FC<{ label: string }> = ({ label }) => (
  <div className="space-y-4 py-6" aria-busy="true">
    <div className="h-7 w-64 max-w-full animate-pulse rounded-badge bg-surface-elevated" />
    <div className="h-72 animate-pulse rounded-card bg-surface-elevated" />
    <p className="text-sm text-ink-muted">{label}</p>
  </div>
);
