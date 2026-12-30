import React from 'react';

/**
 * Half globe, half network. The same shapes as public/assets/images/juntech-globe.svg, in one text
 * color and without the box. Change both together.
 */
export const BrandMark: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="8 8 48.5 48" fill="none" className={className} aria-hidden="true">
    <g stroke="currentColor" strokeWidth="3.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M31 12L45.1 17.9L51 32L45.1 46.1L31 52M31 12C40.5 23 40.5 41 31 52M31 32H51" />
      <path d="M31 12A20 20 0 0 0 31 52M31 12C21.5 23 21.5 41 31 52M11 32H31" />
    </g>
    <g fill="currentColor">
      <circle cx="45.1" cy="17.9" r="4.5" />
      <circle cx="51" cy="32" r="4.5" />
      <circle cx="45.1" cy="46.1" r="4.5" />
    </g>
  </svg>
);
