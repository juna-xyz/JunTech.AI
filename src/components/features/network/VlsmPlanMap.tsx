import React, { useId } from 'react';
import { useSettings } from '../../../context/SettingsContext';
import { CALC_COPY, fillCopy, formatCount } from '../../../i18n/network/calc';
import { parseCidr, parseIpv4, type VlsmPlan } from '../../../services/network/subnetCalculator';
import { Card } from '../../ui/Card';

const COLUMN_WIDTHS = ['w-[15%]', 'w-[14%]', 'w-[27%]', 'w-[30%]', 'w-[14%]'];
const wrap = '[overflow-wrap:anywhere]';
// Below 640px each row stacks and every value carries its column name, so nothing scrolls sideways.
const cellClass = `flex gap-3 py-0.5 tabular-nums text-ink-secondary before:w-2/5 before:shrink-0 before:text-ink-muted before:content-[attr(data-label)] sm:table-cell sm:py-2.5 sm:pr-2 sm:before:hidden ${wrap}`;

export const VlsmPlanMap: React.FC<{ plan: VlsmPlan; parent: string }> = ({ plan, parent }) => {
  const { language } = useSettings();
  const copy = CALC_COPY[language];
  const captionId = useId();
  const start = parseCidr(parent)?.ip ?? 0;
  const share = (addresses: number) => `${(addresses / plan.totalAddresses) * 100}%`;
  const headers = [copy.colNeeded, copy.colSubnet, copy.colRange, copy.colUsable];
  const rows = plan.allocations.map(({ name, hosts, subnet }) => ({
    name,
    cells: [
      formatCount(hosts, language),
      subnet ? `${subnet.network}/${subnet.prefix}` : <span className="font-semibold text-risk-high-ink">{copy.noRoom}</span>,
      subnet && (
        <>
          <span className="block">{subnet.firstHost}</span>
          <span className="block">
            {copy.rangeTo} {subnet.lastHost}
          </span>
        </>
      ),
      subnet && formatCount(subnet.usableHosts, language),
    ],
  }));

  return (
    <Card>
      <h3 className={`text-base font-semibold text-ink ${wrap}`}>{fillCopy(copy.barTitle, { parent })}</h3>
      <div
        role="img"
        aria-label={fillCopy(copy.barAria, { parent })}
        className="relative mt-3 h-12 overflow-hidden rounded-control border border-control-line bg-surface"
      >
        {plan.allocations.map(
          ({ name, subnet }, index) =>
            subnet && (
              <span
                key={index}
                style={{ left: share((parseIpv4(subnet.network) ?? start) - start), width: share(subnet.totalAddresses) }}
                className="absolute inset-y-0 flex items-center border-r border-accent bg-accent-soft [container-type:inline-size]"
              >
                <span className="w-full truncate px-1.5 text-xs font-semibold text-accent [@container(max-width:3rem)]:hidden">
                  {name}
                </span>
              </span>
            )
        )}
      </div>
      <p className="mt-2 text-sm text-ink-muted">{copy.barLegend}</p>

      <p id={captionId} className="mt-5 border-t border-hairline pt-4 text-sm leading-relaxed text-ink-muted">
        {copy.tableCaption}
      </p>
      <table role="table" aria-describedby={captionId} className="mt-2 block w-full text-left text-sm sm:table sm:table-fixed">
        <thead role="rowgroup" className="sr-only sm:not-sr-only sm:table-header-group">
          <tr role="row" className="border-b border-hairline-strong align-bottom">
            {[copy.colName, ...headers].map((header, index) => (
              <th key={header} role="columnheader" scope="col" className={`py-2 pr-2 font-semibold text-ink-muted ${COLUMN_WIDTHS[index]}`}>
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup" className="block sm:table-row-group">
          {rows.map((row, index) => (
            <tr key={index} role="row" className="block border-b border-hairline py-3 align-top last:border-0 sm:table-row sm:py-0">
              <th role="rowheader" scope="row" className={`block pb-1 text-base font-semibold text-ink sm:table-cell sm:py-2.5 sm:pr-2 sm:text-sm ${wrap}`}>
                {row.name}
              </th>
              {row.cells.map((cell, cellIndex) => (
                <td key={cellIndex} role="cell" data-label={headers[cellIndex]} className={`${cellClass} ${cell ? '' : 'max-sm:hidden'}`}>
                  <span className="min-w-0">{cell}</span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
};
