import React from 'react';
import type { AppPath } from '../../types';
import { AppLink } from '../ui/AppLink';

interface SubNavProps {
  label: string;
  current: AppPath;
  items: Array<{ path: AppPath; label: string }>;
  onNavigate: (path: AppPath) => void;
}

/** Links rather than ARIA tabs, because every item has its own address. */
export const SubNav: React.FC<SubNavProps> = ({ label, current, items, onNavigate }) => (
  <nav
    aria-label={label}
    className="mx-auto grid max-w-2xl auto-cols-fr grid-flow-col gap-1 rounded-card border border-hairline bg-surface-muted p-1 sm:rounded-full"
  >
    {items.map((item) => (
      <AppLink
        key={item.path}
        to={item.path}
        onNavigate={onNavigate}
        aria-current={item.path === current ? 'page' : undefined}
        className="pressable inline-flex min-h-11 items-center justify-center rounded-control px-2 text-center text-xs font-semibold leading-tight text-ink-muted hover:text-ink aria-[current=page]:bg-surface aria-[current=page]:text-accent aria-[current=page]:shadow-subtle sm:rounded-full sm:px-4 sm:text-sm"
      >
        {item.label}
      </AppLink>
    ))}
  </nav>
);
