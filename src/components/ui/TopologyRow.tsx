import React from 'react';
import { Check, Globe, Laptop, Network, Router, Server, X, type LucideIcon } from 'lucide-react';

const ICONS = { laptop: Laptop, switch: Network, router: Router, internet: Globe, server: Server } satisfies Record<
  string,
  LucideIcon
>;

export interface TopologyNode {
  name: string;
  detail?: string;
  icon: keyof typeof ICONS;
}

interface TopologyRowProps {
  /** Two to four nodes. More do not fit on a phone. */
  nodes: TopologyNode[];
  /** How many links, counted from the left, carry traffic. The rest are dashed. */
  crossed: number;
  /** Marks the node where a packet arrived or was dropped. */
  stop?: { index: number; ok: boolean };
  /** Receives the element to animate along the line. translateX(100%) is the last node. */
  packetRef?: React.Ref<HTMLSpanElement>;
}

/** Decorative: the surrounding text must say the same thing in words. */
export const TopologyRow: React.FC<TopologyRowProps> = ({ nodes, crossed, stop, packetRef }) => (
  <div className="relative pt-1" aria-hidden="true">
    <div className="absolute inset-x-7 top-8 flex">
      {nodes.slice(1).map((node, index) => (
        <span
          key={node.name}
          className={`h-0 flex-1 border-t-2 ${index < crossed ? 'border-accent' : 'border-dashed border-control-line'}`}
        />
      ))}
    </div>
    {packetRef && (
      <span ref={packetRef} className="absolute inset-x-7 top-8 block opacity-0">
        <span className="absolute -left-2 -top-[7px] size-4 rounded-full bg-accent ring-4 ring-accent-soft" />
      </span>
    )}
    <div className="relative flex justify-between">
      {nodes.map(({ name, detail, icon }, index) => {
        const Icon = ICONS[icon];
        const isStop = stop?.index === index;
        const Mark = stop?.ok ? Check : X;
        return (
          <span key={name} className="flex w-14 flex-col items-center gap-2 text-center text-xs">
            <span
              className={`relative grid size-14 place-items-center rounded-card border bg-surface ${
                isStop ? (stop?.ok ? 'border-risk-low' : 'border-risk-high') : 'border-hairline-strong'
              }`}
            >
              <Icon className="size-6 text-ink" />
              {isStop && (
                <Mark
                  strokeWidth={3}
                  className={`absolute -right-2 -top-2 size-5 rounded-full p-1 text-canvas ${stop?.ok ? 'bg-risk-low' : 'bg-risk-high'}`}
                />
              )}
            </span>
            <span className="space-y-0.5">
              <span className="block whitespace-nowrap font-semibold text-ink">{name}</span>
              {detail && (
                <span className="block whitespace-nowrap text-[11px] tabular-nums text-ink-muted sm:text-xs">{detail}</span>
              )}
            </span>
          </span>
        );
      })}
    </div>
  </div>
);
