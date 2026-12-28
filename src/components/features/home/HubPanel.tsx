import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { AppPath } from '../../../types';
import { AppLink } from '../../ui/AppLink';

interface PanelHeaderProps {
  title: string;
  description: string;
  cta: string;
  path: AppPath;
  onNavigate: (path: AppPath) => void;
}

/** The way in sits in the same corner of every panel, whatever the panel holds below it. */
export const PanelHeader: React.FC<PanelHeaderProps> = ({ title, description, cta, path, onNavigate }) => (
  <div className="space-y-2">
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <h2 className="text-3xl font-extrabold tracking-[-0.03em] text-ink sm:text-4xl">{title}</h2>
      <AppLink
        to={path}
        onNavigate={onNavigate}
        className="group pressable inline-flex min-h-11 items-center gap-2 rounded-full border border-hairline-strong px-4 text-sm font-semibold text-ink hover:border-control-line hover:bg-surface-elevated"
      >
        {cta}
        <ArrowRight
          className="size-4 shrink-0 transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </AppLink>
    </div>
    <p className="max-w-[60ch] text-pretty text-base leading-relaxed text-ink-secondary">{description}</p>
  </div>
);
