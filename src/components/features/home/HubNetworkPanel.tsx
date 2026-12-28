import React, { useRef, useState } from 'react';
import { Check, Globe, Laptop, Network, Router, X } from 'lucide-react';
import type { AppPath } from '../../../types';
import { useSettings } from '../../../context/SettingsContext';
import { GATEWAY_OPTIONS, PING_TARGET, type GatewayOption } from '../../../services/home/hubDemos';
import { Button } from '../../ui/Button';
import { PanelHeader } from './HubPanel';

const NODES = [
  { name: 'Laptop', address: '192.168.10.5', Icon: Laptop },
  { name: 'Switch', address: '', Icon: Network },
  { name: 'Router', address: '192.168.10.1', Icon: Router },
  { name: 'Internet', address: PING_TARGET, Icon: Globe },
];
const LAST_NODE = NODES.length - 1;
const HOP_MS = 420;

const moveTo = (hops: number) => `translateX(${(hops / LAST_NODE) * 100}%)`;

/** Out and back when the ping succeeds. Otherwise the packet stops where the network drops it. */
function getPacketFrames(hops: GatewayOption['hops']): Keyframe[] {
  const steps = { 0: [0, 0.35, 0], 1: [0, 1], 3: [0, 1, 2, 3, 2, 1, 0] }[hops];
  return steps.map((step) => ({ transform: moveTo(step), opacity: 1, easing: 'cubic-bezier(0.77, 0, 0.175, 1)' }));
}

interface HubNetworkPanelProps {
  onNavigate: (path: AppPath) => void;
}

export const HubNetworkPanel: React.FC<HubNetworkPanelProps> = ({ onNavigate }) => {
  const { t, language, reducedMotion } = useSettings();
  const packetRef = useRef<HTMLSpanElement>(null);
  const [gateway, setGateway] = useState<GatewayOption>(GATEWAY_OPTIONS[0]);
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle');

  const isDone = status === 'done';
  const isReachable = gateway.hops === LAST_NODE;

  const send = async () => {
    if (status === 'sending') return;
    setStatus('sending');
    const isStill = reducedMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (packetRef.current && !isStill) {
      const frames = getPacketFrames(gateway.hops);
      await packetRef.current.animate(frames, { duration: HOP_MS * (frames.length - 1) }).finished;
    }
    setStatus('done');
  };

  return (
    // Always dark: the panel reads as equipment, and gives the light page one strong contrast.
    <section className="dark grid gap-8 rounded-card border border-hairline-strong bg-surface-muted p-5 text-ink sm:p-7 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
      <div className="flex min-w-0 flex-col gap-6">
        <PanelHeader
          title={t('navNetwork')}
          description={t('hubNetworkDesc')}
          cta={t('hubNetworkCta')}
          path="/network"
          onNavigate={onNavigate}
        />
        <div className="space-y-4 border-t border-hairline pt-5 lg:mt-auto">
          <p className="max-w-[46ch] text-pretty text-base leading-relaxed text-ink">{t('hubNetworkTask')}</p>
          <fieldset className="min-w-0 max-w-full">
            <legend className="mb-2 text-sm font-semibold text-ink">{t('hubNetworkGateway')}</legend>
            <div className="flex flex-wrap gap-2">
              {GATEWAY_OPTIONS.map((option) => (
                <label key={option.id} className="cursor-pointer">
                  <input
                    type="radio"
                    name="hub-gateway"
                    checked={option.id === gateway.id}
                    onChange={() => {
                      if (status === 'sending') return;
                      setGateway(option);
                      setStatus('idle');
                    }}
                    className="peer sr-only"
                  />
                  <span className="pressable inline-flex min-h-11 items-center rounded-control border border-hairline-strong px-3.5 text-sm font-medium tabular-nums text-ink-secondary hover:border-control-line hover:text-ink peer-checked:border-accent peer-checked:bg-accent-soft peer-checked:text-accent peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                    {option.address || t('hubNetworkGatewayEmpty')}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <Button onClick={() => void send()} aria-disabled={status === 'sending'} className="w-full">
            {t('hubNetworkPing')}
          </Button>
        </div>
      </div>

      <div className="flex min-w-0 flex-col justify-between gap-8">
        <div className="relative pt-1" aria-hidden="true">
          <div className="absolute inset-x-7 top-8 flex">
            {NODES.slice(1).map((node, index) => {
              const isCrossed = isDone && index < gateway.hops;
              return (
                <span
                  key={node.name}
                  className={`h-0 flex-1 border-t-2 ${isCrossed ? 'border-accent' : 'border-dashed border-control-line'}`}
                />
              );
            })}
          </div>
          <span ref={packetRef} className="absolute inset-x-7 top-8 block opacity-0">
            <span className="absolute -left-2 -top-[7px] size-4 rounded-full bg-accent ring-4 ring-accent-soft" />
          </span>
          <div className="relative flex justify-between">
            {NODES.map(({ name, address, Icon }, index) => {
              const isStop = isDone && index === gateway.hops;
              const Mark = isReachable ? Check : X;
              return (
                <span key={name} className="flex w-14 flex-col items-center gap-2 text-center text-xs">
                  <span
                    className={`relative grid size-14 place-items-center rounded-card border bg-surface ${
                      isStop ? (isReachable ? 'border-risk-low' : 'border-risk-high') : 'border-hairline-strong'
                    }`}
                  >
                    <Icon className="size-6 text-ink" />
                    {isStop && (
                      <Mark
                        strokeWidth={3}
                        className={`absolute -right-2 -top-2 size-5 rounded-full p-1 text-canvas ${isReachable ? 'bg-risk-low' : 'bg-risk-high'}`}
                      />
                    )}
                  </span>
                  <span className="space-y-0.5">
                    <span className="block font-semibold text-ink">{name}</span>
                    <span className="block whitespace-nowrap text-[11px] tabular-nums text-ink-muted sm:text-xs">{address}</span>
                  </span>
                </span>
              );
            })}
          </div>
        </div>

        <div className="rounded-control border border-hairline bg-canvas p-4" role="status">
          <p className="break-words font-mono text-[13px] leading-relaxed text-ink-muted">$ ping {PING_TARGET}</p>
          <p
            className={`min-h-[1.375rem] break-words font-mono text-[13px] leading-relaxed ${isReachable ? 'text-risk-low-ink' : 'text-risk-high-ink'}`}
          >
            {isDone && gateway.output}
          </p>
          <p className="mt-2 min-h-[4.25rem] text-sm leading-relaxed text-ink-secondary sm:min-h-[2.75rem]">
            {isDone ? gateway.explanation[language] : t(status === 'sending' ? 'hubNetworkPinging' : 'hubNetworkIdle')}
          </p>
        </div>
      </div>
    </section>
  );
};
