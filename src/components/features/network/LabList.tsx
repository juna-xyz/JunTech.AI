import React, { useId, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { useSettings } from '../../../context/SettingsContext';
import { fillCopy } from '../../../i18n/network/calc';
import { LAB_COPY } from '../../../i18n/network/lab';
import { LAB_SCENARIOS } from '../../../services/network/cliSimulator';
import type { LabId, LabScenario } from '../../../services/network/labTypes';
import { Button } from '../../ui/Button';
import { inputClass } from '../blueprint/BlueprintFields';

export const VENDOR_NAMES: Record<LabScenario['vendor'], string> = { mikrotik: 'MikroTik', cisco: 'Cisco' };
export const LEVEL_KEYS = { basic: 'levelBasic', intermediate: 'levelIntermediate' } as const;

const GROUPS = (['mikrotik', 'cisco'] as const).map((vendor) => ({
  name: VENDOR_NAMES[vendor],
  labs: LAB_SCENARIOS.filter((lab) => lab.vendor === vendor),
}));

interface LabListProps {
  activeId: LabId;
  solved: LabId[];
  onSelect: (id: LabId) => void;
  onClear: () => void;
}

export const LabList: React.FC<LabListProps> = ({ activeId, solved, onSelect, onClear }) => {
  const { language } = useSettings();
  const copy = LAB_COPY[language];
  const selectId = useId();
  const progressRef = useRef<HTMLParagraphElement>(null);
  const returnFocus = useRef(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const done = LAB_SCENARIOS.filter((lab) => solved.includes(lab.id)).length;
  const total = LAB_SCENARIOS.length;
  const progressText = fillCopy(copy.progress, { done, total });

  return (
    <div className="min-w-0 space-y-4">
      <div>
        {/* The row keeps its height, so the clear button appearing after the first solve shifts nothing. */}
        <div className="flex min-h-11 items-center justify-between gap-3">
          <p ref={progressRef} tabIndex={-1} className="text-sm font-semibold tabular-nums text-ink">
            {progressText}
          </p>
          {done > 0 && !isConfirming && (
            <button
              type="button"
              ref={(node) => {
                if (!node || !returnFocus.current) return;
                returnFocus.current = false;
                node.focus();
              }}
              onClick={() => setIsConfirming(true)}
              className="pressable min-h-11 shrink-0 rounded-control text-sm font-medium text-ink-muted underline hover:text-ink"
            >
              {copy.clear}
            </button>
          )}
        </div>
        <div
          role="progressbar"
          aria-label={copy.progressLabel}
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={done}
          aria-valuetext={progressText}
          className="h-1.5 overflow-hidden rounded-full bg-surface-elevated"
        >
          <div
            className="h-full origin-left bg-accent transition-transform duration-300"
            style={{ transform: `scaleX(${done / total})` }}
          />
        </div>

        {done > 0 && isConfirming && (
          <div className="mt-3 space-y-2">
            <p id={`${selectId}-question`} className="text-pretty text-sm leading-relaxed text-ink-secondary">
              {copy.clearQuestion}
            </p>
            <div role="group" aria-labelledby={`${selectId}-question`} className="flex flex-wrap gap-2">
              <Button
                variant="danger"
                onClick={() => {
                  setIsConfirming(false);
                  onClear();
                  progressRef.current?.focus();
                }}
              >
                {copy.clearConfirm}
              </Button>
              <Button
                variant="outline"
                autoFocus
                onClick={() => {
                  returnFocus.current = true;
                  setIsConfirming(false);
                }}
              >
                {copy.cancel}
              </Button>
            </div>
          </div>
        )}
      </div>

      <div className="lg:hidden">
        <label htmlFor={selectId} className="mb-1.5 block text-sm font-semibold text-ink">
          {copy.selectLabel}
        </label>
        <select
          id={selectId}
          value={activeId}
          onChange={(event) => {
            const next = LAB_SCENARIOS.find((lab) => lab.id === event.target.value);
            if (next) onSelect(next.id);
          }}
          className={inputClass}
        >
          {GROUPS.map((group) => (
            <optgroup key={group.name} label={group.name}>
              {group.labs.map((lab) => (
                <option key={lab.id} value={lab.id}>
                  {lab.title[language]}
                  {solved.includes(lab.id) ? ` (${copy.solvedMark})` : ''}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>

      <nav aria-label={copy.listTitle} className="hidden space-y-5 lg:block">
        <h2 className="sr-only">{copy.listTitle}</h2>
        {GROUPS.map((group) => (
          <div key={group.name}>
            <h3 className="mb-1.5 border-b border-hairline pb-1.5 text-sm font-semibold text-ink">{group.name}</h3>
            <ul className="space-y-1">
              {group.labs.map((lab) => {
                const isActive = lab.id === activeId;
                return (
                  <li key={lab.id}>
                    <button
                      type="button"
                      aria-current={isActive ? 'true' : undefined}
                      onClick={() => onSelect(lab.id)}
                      className={`pressable flex min-h-11 w-full items-start gap-2 rounded-control border px-3 py-2 text-left ${
                        isActive ? 'border-brand-border bg-brand-soft' : 'border-transparent hover:bg-surface-elevated'
                      }`}
                    >
                      <span className="min-w-0 flex-1">
                        <span className={`block text-sm font-semibold ${isActive ? 'text-accent' : 'text-ink'}`}>
                          {lab.title[language]}
                        </span>
                        <span className="block text-xs text-ink-muted">{copy[LEVEL_KEYS[lab.level]]}</span>
                      </span>
                      {solved.includes(lab.id) && (
                        <>
                          <Check className="mt-0.5 size-4 shrink-0 text-risk-low-ink" aria-hidden="true" />
                          <span className="sr-only">{copy.solvedMark}</span>
                        </>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </div>
  );
};
