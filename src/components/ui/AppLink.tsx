import React from 'react';
import type { AppPath } from '../../types';

interface AppLinkProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'onClick'> {
  to: AppPath;
  onNavigate: (path: AppPath) => void;
}

/** A real link, so opening it in a new tab still works. Only a plain click stays in the app. */
export const AppLink: React.FC<AppLinkProps> = ({ to, onNavigate, children, ...props }) => (
  <a
    href={to}
    onClick={(event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      onNavigate(to);
    }}
    {...props}
  >
    {children}
  </a>
);
