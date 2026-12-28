import React, { useId, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Plus, Trash2 } from 'lucide-react';
import { useSettings } from '../../../context/SettingsContext';
import { CALC_COPY, fillCopy, formatCount } from '../../../i18n/network/calc';
import {
  describeSubnet,
  parseCidr,
  parseIpv4,
  planVlsm,
  prefixForHosts,
  type VlsmNeed,
} from '../../../services/network/subnetCalculator';
import { Button } from '../../ui/Button';
import { Card } from '../../ui/Card';
import { inputClass } from '../blueprint/BlueprintFields';
import { VlsmPlanMap } from './VlsmPlanMap';

const EXAMPLE_PARENT = '192.168.10.0/24';
const MAX_NEEDS = 12;
const DEFAULT_ROWS = [
  { id: 1, name: 'Staff', hosts: '50' },
  { id: 2, name: 'Lab', hosts: '25' },
  { id: 3, name: 'Server', hosts: '10' },
];
const TEXT_PROPS = { type: 'text', autoComplete: 'off', autoCapitalize: 'none', spellCheck: false } as const;
const wrap = '[overflow-wrap:anywhere]';

const parseHosts = (text: string) => (/^\d+$/.test(text.trim()) && Number(text) >= 1 ? Number(text) : null);

const isPrivateBlock = ({ network, broadcast }: { network: string; broadcast: string | null }) =>
  [network, broadcast ?? network].every((address) => describeSubnet(parseIpv4(address) ?? 0, 32).scope === 'private');

/** The smallest block around the parent address that holds every need. */
const suggestParent = (ip: number, prefix: number, needs: VlsmNeed[]) => {
  const total = needs.reduce((sum, need) => {
    const needPrefix = prefixForHosts(need.hosts);
    return sum + (needPrefix === null ? Infinity : 2 ** (32 - needPrefix));
  }, 0);
  let next = prefix;
  while (next >= 0 && 2 ** (32 - next) < total) next -= 1;
  if (next < 0) return null;
  // Growing 192.168.0.0/16 would take in addresses that belong to others, and 10.0.0.0/8 has far more room.
  const isPrivate = describeSubnet(ip, 32).scope === 'private';
  if (isPrivate && !isPrivateBlock(describeSubnet(ip, next))) return next < 8 ? null : `10.0.0.0/${next}`;
  return `${describeSubnet(ip, next).network}/${next}`;
};

export const VlsmPlanner: React.FC = () => {
  const { language } = useSettings();
  const copy = CALC_COPY[language];
  const id = useId();
  const parentRef = useRef<HTMLInputElement>(null);
  const nextId = useRef(DEFAULT_ROWS.length + 1);
  const [parentText, setParentText] = useState(EXAMPLE_PARENT);
  const [rows, setRows] = useState(DEFAULT_ROWS);
  const [addedId, setAddedId] = useState<number | null>(null);

  const parsed = parseCidr(parentText);
  const block = parsed && describeSubnet(parsed.ip, parsed.prefix);
  const parent = block ? `${block.network}/${block.prefix}` : '';
  const nameOf = (name: string, index: number) => name.trim() || fillCopy(copy.needFallbackName, { n: index + 1 });
  const needs = rows.flatMap((row, index) => {
    const hosts = parseHosts(row.hosts);
    return hosts === null ? [] : [{ name: nameOf(row.name, index), hosts }];
  });
  const plan = parsed && needs.length > 0 ? planVlsm(parsed.ip, parsed.prefix, needs) : null;
  const suggestion = parsed && plan && !plan.fits ? suggestParent(parsed.ip, parsed.prefix, needs) : null;
  const skipped = rows.length - needs.length;
  const VerdictIcon = plan?.fits ? CheckCircle2 : AlertTriangle;

  const update = (rowId: number, patch: { name?: string; hosts?: string }) =>
    setRows((list) => list.map((row) => (row.id === rowId ? { ...row, ...patch } : row)));
  const addRow = () => {
    const rowId = nextId.current++;
    setAddedId(rowId);
    setRows((list) => [...list, { id: rowId, name: '', hosts: '' }]);
  };
  const removeRow = (index: number) => {
    // Focus a neighbour first: the pressed button is about to disappear.
    const neighbour = rows[index + 1] ?? rows[index - 1];
    document.getElementById(`${id}-name-${neighbour.id}`)?.focus();
    setRows((list) => list.filter((row) => row.id !== rows[index].id));
  };
  const applyParent = (next: string) => {
    setParentText(next);
    parentRef.current?.focus();
  };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-8">
      <Card className="space-y-6">
        <p className="text-sm leading-relaxed text-ink-muted">{copy.vlsmHelp}</p>
        <div className="space-y-1.5">
          <label htmlFor={`${id}-parent`} className="block text-sm font-semibold text-ink">
            {copy.parentLabel}
          </label>
          <input
            ref={parentRef}
            id={`${id}-parent`}
            {...TEXT_PROPS}
            value={parentText}
            maxLength={24}
            aria-invalid={parsed ? undefined : true}
            aria-describedby={`${id}-parent-note ${id}-parent-help`}
            onChange={(event) => setParentText(event.target.value)}
            className={`${inputClass} tabular-nums aria-[invalid=true]:border-risk-high`}
          />
          <p id={`${id}-parent-note`} role="status" className={`text-sm font-medium ${parsed ? 'text-ink-secondary' : 'text-risk-high-ink'}`}>
            {!parsed && fillCopy(copy.parentInvalid, { example: EXAMPLE_PARENT })}
            {block && block.address !== block.network && fillCopy(copy.parentAdjusted, { network: parent })}
          </p>
          <p id={`${id}-parent-help`} className="text-sm text-ink-muted">
            {copy.parentHelp}
          </p>
        </div>

        <fieldset className="min-w-0 space-y-3">
          <legend className="text-sm font-semibold text-ink">{copy.needsTitle}</legend>
          <p className="text-sm leading-relaxed text-ink-muted">{copy.needsHelp}</p>
          <div aria-hidden="true" className="flex gap-2 text-sm text-ink-muted">
            <span className="flex-1">{copy.needName}</span>
            <span className="w-20">{copy.needHosts}</span>
            <span className="w-11" />
          </div>
          <ul className="space-y-2">
            {rows.map((row, index) => {
              const name = nameOf(row.name, index);
              const isWrong = parseHosts(row.hosts) === null;
              return (
                <li key={row.id}>
                  <div className="flex items-center gap-2">
                    <input
                      id={`${id}-name-${row.id}`}
                      {...TEXT_PROPS}
                      value={row.name}
                      maxLength={60}
                      autoFocus={row.id === addedId}
                      aria-label={fillCopy(copy.needNameAria, { n: index + 1 })}
                      onChange={(event) => update(row.id, { name: event.target.value })}
                      className={`${inputClass} flex-1`}
                    />
                    <input
                      {...TEXT_PROPS}
                      inputMode="numeric"
                      value={row.hosts}
                      maxLength={10}
                      aria-label={fillCopy(copy.needHostsAria, { name })}
                      aria-invalid={isWrong || undefined}
                      aria-describedby={`${id}-error-${row.id}`}
                      onChange={(event) => update(row.id, { hosts: event.target.value })}
                      className={`${inputClass} !w-20 shrink-0 tabular-nums aria-[invalid=true]:border-risk-high`}
                    />
                    <button
                      type="button"
                      disabled={rows.length === 1}
                      aria-label={fillCopy(copy.removeNeed, { name })}
                      onClick={() => removeRow(index)}
                      className="pressable inline-flex size-11 shrink-0 items-center justify-center rounded-control border border-hairline-strong bg-surface text-ink-muted enabled:hover:bg-surface-elevated enabled:hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                  <p id={`${id}-error-${row.id}`} role="status" className="text-sm font-medium text-risk-high-ink">
                    {isWrong && copy.needHostsInvalid}
                  </p>
                </li>
              );
            })}
          </ul>
          <Button variant="secondary" onClick={addRow} disabled={rows.length >= MAX_NEEDS} className="w-full gap-2">
            <Plus className="size-4" aria-hidden="true" />
            {copy.addNeed}
          </Button>
          {rows.length >= MAX_NEEDS && <p className="text-sm text-ink-muted">{fillCopy(copy.maxNeeds, { max: MAX_NEEDS })}</p>}
        </fieldset>
      </Card>

      <div className="min-w-0 space-y-6">
        {plan ? (
          <>
            <div
              role="status"
              className={`flex gap-3 rounded-card border p-4 sm:p-5 ${plan.fits ? 'border-risk-low-border bg-risk-low-soft' : 'border-risk-high-border bg-risk-high-soft'}`}
            >
              <VerdictIcon className={`mt-0.5 size-5 shrink-0 ${plan.fits ? 'text-risk-low-ink' : 'text-risk-high-ink'}`} aria-hidden="true" />
              <div className={`min-w-0 space-y-2 text-ink ${wrap}`}>
                <p className="text-base font-semibold tabular-nums">
                  {plan.fits
                    ? fillCopy(copy.verdictFits, {
                        remaining: formatCount(plan.totalAddresses - plan.usedAddresses, language),
                        total: formatCount(plan.totalAddresses, language),
                        parent,
                      })
                    : fillCopy(copy.verdictNoFit, {
                        parent,
                        names: plan.allocations.filter((item) => !item.subnet).map((item) => item.name).join(', '),
                      })}
                </p>
                {!plan.fits && (
                  <p className="text-sm">
                    {suggestion ? fillCopy(copy.verdictSuggest, { parent: suggestion }) : copy.verdictNoSuggestion}
                  </p>
                )}
                {skipped > 0 && <p className="text-sm">{fillCopy(copy.verdictSkipped, { count: skipped })}</p>}
                {suggestion && (
                  <Button variant="outline" onClick={() => applyParent(suggestion)}>
                    {fillCopy(copy.verdictApply, { parent: suggestion })}
                  </Button>
                )}
              </div>
            </div>
            <VlsmPlanMap plan={plan} parent={parent} />
          </>
        ) : (
          <Card padding="lg" className="flex flex-col items-start gap-3">
            <h3 className="text-lg font-semibold text-ink">{copy.vlsmEmptyTitle}</h3>
            <p className="max-w-[52ch] text-base leading-relaxed text-ink-muted">
              {parsed ? copy.vlsmEmptyNeeds : copy.vlsmEmptyParent}
            </p>
            {!parsed && (
              <Button variant="outline" onClick={() => applyParent(EXAMPLE_PARENT)}>
                {fillCopy(copy.useExample, { example: EXAMPLE_PARENT })}
              </Button>
            )}
          </Card>
        )}
      </div>
    </div>
  );
};
