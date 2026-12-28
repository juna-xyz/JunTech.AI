import React from 'react';
import type { BlueprintPreset } from '../../../services/blueprint/presets';
import type { LookId } from '../../../services/blueprint/catalog';
import { useSettings } from '../../../context/SettingsContext';

const Bar: React.FC<{ className?: string }> = ({ className = '' }) => (
  <span className={`block h-1.5 rounded-full bg-control-line ${className}`} />
);

const WebAppPreview: React.FC = () => (
  <div className="grid h-full grid-cols-[3.5rem_1fr] rounded-t-control border border-b-0 border-hairline-strong bg-surface">
    <div className="space-y-2.5 border-r border-hairline p-2.5 pt-3">
      <Bar className="w-5 bg-ink" />
      <Bar className="w-8 bg-accent" />
      <Bar className="w-7" />
      <Bar className="w-8" />
    </div>
    <div className="space-y-2 p-3">
      {['w-24', 'w-16', 'w-20'].map((width, index) => (
        <div key={width} className="flex items-center gap-2 rounded-badge border border-hairline p-2">
          <span className={`size-3 rounded-[3px] border ${index === 0 ? 'border-accent bg-accent' : 'border-control-line'}`} />
          <Bar className={width} />
        </div>
      ))}
    </div>
  </div>
);

const LandingPreview: React.FC<{ words: string[] }> = ({ words }) => (
  <div className="grid h-full grid-cols-[1.2fr_1fr] rounded-t-control border border-b-0 border-hairline-strong bg-surface">
    <div className="flex flex-col justify-center gap-2.5 p-4">
      <p className="font-display text-lg font-extrabold leading-none tracking-tight text-ink">{words[0]}</p>
      <Bar className="w-20" />
      <span className="w-fit rounded-badge bg-cta px-2 py-1 text-[10px] font-semibold text-cta-ink">{words[1]}</span>
    </div>
    <svg viewBox="0 0 100 120" preserveAspectRatio="xMidYMid slice" className="size-full bg-accent-soft text-accent">
      <circle cx="70" cy="34" r="12" fill="currentColor" />
      <path d="M0 120V84l28-26 24 22 20-14 28 24v30z" fill="currentColor" opacity="0.55" />
    </svg>
  </div>
);

const ApiPreview: React.FC = () => (
  <div className="h-full space-y-1.5 rounded-t-control border border-b-0 border-hairline-strong bg-surface p-3.5 font-mono text-[11px] leading-relaxed text-ink-muted">
    <p className="text-ink">
      <span className="font-semibold text-accent">GET</span> /products?q=semen
    </p>
    <p className="text-risk-low-ink">200 OK</p>
    <p>{'{ "name": "Semen 40 kg",'}</p>
    <p className="pl-3">{'"stock": 18 }'}</p>
  </div>
);

const CliPreview: React.FC = () => (
  <div className="dark h-full space-y-1.5 rounded-t-control border border-b-0 border-hairline-strong bg-canvas p-3.5 font-mono text-[11px] leading-relaxed text-ink-muted">
    <p className="text-ink">
      <span className="text-accent">$</span> tugas add &quot;Laporan fisika&quot;
    </p>
    <p>due 2026-01-14</p>
    <p className="text-ink">
      <span className="text-accent">$</span> tugas list
    </p>
    <p className="text-risk-low-ink">1 task, 1 reminder set</p>
  </div>
);

const DashboardPreview: React.FC = () => (
  <div className="flex h-full flex-col gap-2.5 rounded-t-control border border-b-0 border-hairline-strong bg-surface p-3.5 pb-0">
    <div className="flex items-baseline justify-between">
      <p className="font-display text-xl font-extrabold tabular-nums tracking-tight text-ink">1.284.500</p>
      <Bar className="w-10" />
    </div>
    <div className="flex flex-1 items-end gap-1.5">
      {['h-1/3', 'h-1/2', 'h-2/5', 'h-3/4', 'h-3/5', 'h-full', 'h-4/5'].map((height, index) => (
        <span key={height} className={`flex-1 rounded-t-[3px] ${height} ${index === 5 ? 'bg-accent' : 'bg-hairline-strong'}`} />
      ))}
    </div>
  </div>
);

const PortfolioPreview: React.FC<{ words: string[] }> = ({ words }) => (
  <div className="grid h-full grid-cols-3 grid-rows-[auto_1fr] gap-2 rounded-t-control border border-b-0 border-hairline-strong bg-surface p-3.5 pb-0">
    <p className="col-span-3 font-display text-xl font-extrabold leading-none tracking-tight text-ink">{words[2]}</p>
    <span className="col-span-2 rounded-t-badge bg-ink" />
    <span className="mt-4 rounded-t-badge bg-accent" />
  </div>
);

const WORDS = { id: ['Jahit rapi, pas di badan', 'Pesan', 'Karya pilihan'], en: ['Tailored to fit you', 'Order', 'Selected work'] };

export const StarterPreview: React.FC<{ id: BlueprintPreset['id'] }> = ({ id }) => {
  const words = WORDS[useSettings().language];
  return {
    'web-app': <WebAppPreview />,
    landing: <LandingPreview words={words} />,
    api: <ApiPreview />,
    'agent-cli': <CliPreview />,
    'store-dashboard': <DashboardPreview />,
    portfolio: <PortfolioPreview words={words} />,
  }[id];
};

const EditorialPreview: React.FC = () => (
  <div className="flex h-full flex-col justify-end gap-3 p-4">
    <p className="border-t-2 border-ink pt-2 font-display text-3xl font-extrabold leading-[0.9] tracking-[-0.04em] text-ink">Kopi &amp; Kota</p>
    <div className="grid grid-cols-3 gap-3 border-t border-control-line pt-2.5">
      {[0, 1, 2].map((column) => (
        <span key={column} className="space-y-1.5">
          <Bar className="h-1" />
          <Bar className="h-1" />
          <Bar className="h-1 w-2/3" />
        </span>
      ))}
    </div>
  </div>
);

const MESH_SIZE = 12;
const MESH_POINTS = Array.from({ length: 15 }, (_, row) =>
  Array.from({ length: 23 }, (_, column) => {
    const [x, y] = [column * MESH_SIZE - 6, row * MESH_SIZE - 6];
    const [dx, dy] = [x - 150, y - 66];
    const reach = Math.max(0, 1 - Math.hypot(dx, dy) / 90);
    const push = 1 + reach * reach * (1 - reach) * 2.4;
    return `${(150 + dx * push).toFixed(1)} ${(66 + dy * push).toFixed(1)}`;
  })
);
const MESH_PATH = [
  ...MESH_POINTS.map((row) => `M${row.join('L')}`),
  ...MESH_POINTS[0].map((_, column) => `M${MESH_POINTS.map((row) => row[column]).join('L')}`),
].join('');

const MeshPreview: React.FC = () => (
  <svg viewBox="0 0 250 150" preserveAspectRatio="xMidYMid slice" className="size-full">
    <path d={MESH_PATH} fill="none" stroke="var(--color-control-line)" strokeWidth="0.6" />
    <circle cx="150" cy="66" r="4" fill="var(--color-accent)" />
  </svg>
);

const BentoPreview: React.FC = () => (
  <div className="grid h-full grid-cols-4 grid-rows-2 gap-2 p-3.5">
    <span className="col-span-2 row-span-2 flex flex-col justify-between rounded-control bg-ink p-3">
      <span className="h-1.5 w-8 rounded-full bg-canvas" />
      <span className="font-display text-2xl font-extrabold tabular-nums text-canvas">72%</span>
    </span>
    <span className="col-span-2 flex items-end gap-1 rounded-control border border-hairline-strong bg-surface p-2.5">
      {['h-2', 'h-4', 'h-3', 'h-6', 'h-5'].map((height) => (
        <span key={height} className={`flex-1 rounded-[2px] bg-accent ${height}`} />
      ))}
    </span>
    <span className="rounded-control bg-accent" />
    <span className="grid place-items-center rounded-control border border-hairline-strong bg-surface">
      <span className="size-5 rounded-full border-[3px] border-ink" />
    </span>
  </div>
);

const TICKER_ITEMS = ['Buka 24 jam', 'Gratis ongkir', 'Menu baru', 'Promo Senin', 'Bisa QRIS', 'Buka 24 jam', 'Gratis ongkir'];

const TickerPreview: React.FC = () => (
  <div className="flex h-full flex-col justify-center overflow-hidden">
    <p className="-ml-6 w-max -rotate-6 whitespace-nowrap border-y-2 border-ink bg-surface py-2 font-display text-lg font-extrabold tracking-tight text-ink">
      {TICKER_ITEMS.map((item, index) => (
        <React.Fragment key={index}>
          {item}
          <span className="px-3 text-accent">/</span>
        </React.Fragment>
      ))}
    </p>
  </div>
);

const SwissPreview: React.FC = () => (
  <div className="grid h-full grid-cols-2">
    <div className="flex items-end bg-cta p-3">
      <span className="font-display text-6xl font-extrabold leading-[0.75] tracking-[-0.06em] text-cta-ink">Aa</span>
    </div>
    <div className="grid content-between bg-surface p-3.5">
      <span className="space-y-1.5">
        <Bar className="w-12 bg-ink" />
        <Bar className="w-16" />
      </span>
      <span className="grid grid-cols-2 gap-2 border-t border-ink pt-2">
        <Bar />
        <Bar />
        <Bar className="w-2/3" />
        <Bar className="w-1/2" />
      </span>
    </div>
  </div>
);

const ConsolePreview: React.FC = () => (
  <div className="dark h-full bg-canvas p-4 font-mono text-[11px] leading-relaxed text-ink-muted">
    <p className="text-ink">
      <span className="text-accent">&gt;</span> deploy --prod
    </p>
    <p>build ......... 3.4s</p>
    <p>tests ......... 107/107</p>
    <p className="text-risk-low-ink">ready</p>
    <span className="mt-1 block h-3.5 w-2 bg-accent" />
  </div>
);

const LOOK_PREVIEWS: Record<LookId, React.FC> = {
  'editorial-paper': EditorialPreview,
  'interactive-mesh': MeshPreview,
  'bento-workspace': BentoPreview,
  'slanted-ticker': TickerPreview,
  'swiss-split': SwissPreview,
  'terminal-console': ConsolePreview,
};

export const LookPreview: React.FC<{ id: LookId }> = ({ id }) => {
  const Preview = LOOK_PREVIEWS[id];
  return <Preview />;
};
