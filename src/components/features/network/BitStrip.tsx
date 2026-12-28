import React from 'react';
import { fillCopy, type CalcCopy } from '../../../i18n/network/calc';
import type { SubnetInfo } from '../../../services/network/subnetCalculator';
import { Card } from '../../ui/Card';

export const BitStrip: React.FC<{ info: SubnetInfo; copy: CalcCopy }> = ({ info, copy }) => {
  const { prefix } = info;
  const counts = { prefix, network: prefix, host: 32 - prefix };
  const decimals = info.address.split('.');
  const legend = [
    { text: copy.bitsNetwork, swatch: 'border-accent-border bg-accent-soft' },
    { text: copy.bitsHost, swatch: 'border-control-line' },
  ];

  return (
    <Card>
      <h3 className="text-base font-semibold text-ink">{copy.bitsTitle}</h3>
      <p className="mt-1 text-sm leading-relaxed text-ink-muted">{copy.bitsIntro}</p>
      <div
        role="img"
        aria-label={fillCopy(copy.bitsAria, { ...counts, address: info.address, binary: info.addressBinary })}
        className="mt-5 grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-4"
      >
        {info.addressBinary.split('.').map((octet, octetIndex) => (
          <div key={octetIndex} aria-hidden="true" className="min-w-0">
            <div className="grid grid-cols-8 gap-0.5">
              {[...octet].map((bit, bitIndex) => {
                const index = octetIndex * 8 + bitIndex;
                return (
                  <span
                    key={bitIndex}
                    className={`relative flex h-10 items-center justify-center rounded-badge border font-mono text-sm ${
                      index < prefix
                        ? 'border-accent-border bg-accent-soft font-semibold text-accent'
                        : 'border-control-line text-ink-muted'
                    }`}
                  >
                    {bit}
                    {index === prefix && index > 0 && <span className="absolute -inset-y-2 -left-1 w-0.5 bg-ink" />}
                  </span>
                );
              })}
            </div>
            <p className="mt-1.5 text-center text-sm tabular-nums text-ink-secondary">{decimals[octetIndex]}</p>
          </div>
        ))}
      </div>
      <p className="mt-4 text-sm font-semibold text-ink">{fillCopy(copy.bitsBoundary, counts)}</p>
      <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-1.5 text-sm text-ink-muted">
        {legend.map((item) => (
          <li key={item.text} className="flex items-center gap-2">
            <span aria-hidden="true" className={`size-4 shrink-0 rounded-badge border ${item.swatch}`} />
            {item.text}
          </li>
        ))}
      </ul>
    </Card>
  );
};
