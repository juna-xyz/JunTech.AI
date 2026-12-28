import React, { useState } from 'react';
import { flushSync } from 'react-dom';
import { ChevronDown } from 'lucide-react';
import { useSettings } from '../../../context/SettingsContext';
import { LEARN_COPY } from '../../../i18n/network/learn';
import type { LabId } from '../../../services/network/labTypes';
import {
  filterModules,
  NETWORK_MODULES,
  type LevelFilter,
  type NetworkModule,
  type VendorFilter,
} from '../../../services/network/networkModules';
import { Choice } from '../blueprint/BlueprintFields';
import { Button } from '../../ui/Button';
import { NetworkModuleView } from './NetworkModuleView';

const LEVELS: LevelFilter[] = ['all', 'basic', 'intermediate'];
const VENDORS: VendorFilter[] = ['all', 'any', 'mikrotik', 'cisco', 'linux'];
const VENDOR_NAMES: Record<Exclude<NetworkModule['vendor'], 'any'>, string> = {
  mikrotik: 'MikroTik',
  cisco: 'Cisco',
  linux: 'Linux',
};
// Five options do not fit one row on a phone, so they wrap as three over two.
const VENDOR_GRID =
  'grid grid-cols-6 sm:flex sm:[&>button]:whitespace-nowrap [&>button]:col-span-2 [&>button:nth-child(n+4)]:col-span-3';

export const NetworkLearnTab: React.FC<{ onOpenLab: (id: LabId) => void }> = ({ onOpenLab }) => {
  const { language } = useSettings();
  const copy = LEARN_COPY[language];
  const [level, setLevel] = useState<LevelFilter>('all');
  const [vendor, setVendor] = useState<VendorFilter>('all');
  const [openId, setOpenId] = useState<string | null>(NETWORK_MODULES[0].id);
  const visible = filterModules(level, vendor);

  const levelNames = { all: copy.all, basic: copy.basic, intermediate: copy.intermediate };
  const vendorNames = { all: copy.all, any: copy.anyVendor, ...VENDOR_NAMES };

  const applyFilters = (nextLevel: LevelFilter, nextVendor: VendorFilter) => {
    const next = filterModules(nextLevel, nextVendor);
    setLevel(nextLevel);
    setVendor(nextVendor);
    setOpenId((current) => (next.some((item) => item.id === current) ? current : (next[0]?.id ?? null)));
  };

  // Closing a tall row above the clicked one would drag its header off screen, so hold it in place.
  const toggle = (id: string, header: HTMLElement) => {
    const before = header.getBoundingClientRect().top;
    flushSync(() => setOpenId((current) => (current === id ? null : id)));
    window.scrollBy({ top: header.getBoundingClientRect().top - before, behavior: 'instant' });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 lg:flex-row lg:flex-wrap lg:gap-x-8">
        <div className="space-y-1.5">
          <p className="text-sm font-semibold text-ink" aria-hidden="true">
            {copy.levelFilter}
          </p>
          <Choice
            label={copy.levelFilter}
            options={LEVELS.map((id) => ({ id, label: levelNames[id] }))}
            value={level}
            onChange={(next) => applyFilters(next, vendor)}
            className="sm:w-80"
          />
        </div>
        <div className="space-y-1.5">
          <p className="text-sm font-semibold text-ink" aria-hidden="true">
            {copy.vendorFilter}
          </p>
          <Choice
            label={copy.vendorFilter}
            options={VENDORS.map((id) => ({ id, label: vendorNames[id] }))}
            value={vendor}
            onChange={(next) => applyFilters(level, next)}
            className={`${VENDOR_GRID} sm:w-[38rem] sm:max-w-full`}
          />
        </div>
      </div>

      <p role="status" className="text-sm text-ink-muted">
        {copy.resultCount(visible.length)}
      </p>

      {visible.length === 0 ? (
        <div className="border-y border-hairline-strong py-12">
          <h2 className="text-xl font-bold text-ink">{copy.emptyTitle}</h2>
          <p className="mt-2 text-ink-muted">{copy.emptyBody}</p>
          <Button variant="outline" className="mt-5" onClick={() => applyFilters('all', 'all')}>
            {copy.showAll}
          </Button>
        </div>
      ) : (
        <div className="divide-y divide-hairline-strong border-y border-hairline-strong [overflow-anchor:none]">
          {visible.map((item) => {
            const isOpen = item.id === openId;
            const id = `network-module-${item.id}`;
            return (
              <div key={item.id}>
                <h2>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`${id}-panel`}
                    aria-labelledby={`${id}-title`}
                    aria-describedby={`${id}-summary ${id}-meta`}
                    onClick={(event) => toggle(item.id, event.currentTarget)}
                    className="group flex min-h-11 w-full items-start gap-3 py-5 text-left"
                  >
                    <span className="flex min-w-0 flex-1 flex-col gap-2 lg:flex-row lg:items-baseline lg:justify-between lg:gap-8">
                      <span className="min-w-0">
                        <span
                          id={`${id}-title`}
                          className="block text-balance font-display text-xl font-bold tracking-tight text-ink transition-colors group-hover:text-accent sm:text-2xl"
                        >
                          {item.title[language]}
                        </span>
                        <span id={`${id}-summary`} className="mt-1 block font-sans text-sm font-normal text-ink-muted">
                          {item.summary[language]}
                        </span>
                      </span>
                      <span
                        id={`${id}-meta`}
                        className="flex shrink-0 flex-wrap gap-x-5 font-sans text-sm font-normal text-ink-muted lg:justify-end"
                      >
                        <span className="font-semibold text-ink-secondary">{levelNames[item.level]}</span>
                        <span>{vendorNames[item.vendor]}</span>
                      </span>
                    </span>
                    <ChevronDown
                      className={`mt-1 size-5 shrink-0 text-ink-muted transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                </h2>
                <div id={`${id}-panel`} role="region" aria-labelledby={`${id}-title`} hidden={!isOpen}>
                  {isOpen && <NetworkModuleView module={item} onOpenLab={onOpenLab} />}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
