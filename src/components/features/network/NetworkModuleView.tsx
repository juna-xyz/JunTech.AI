import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { useSettings } from '../../../context/SettingsContext';
import { LEARN_COPY } from '../../../i18n/network/learn';
import type { LabId } from '../../../services/network/labTypes';
import type { NetworkModule } from '../../../services/network/networkModules';
import { Button } from '../../ui/Button';
import { TopologyRow } from '../../ui/TopologyRow';

interface CommandBlockProps {
  label: string;
  lines: string[];
}

const CommandBlock: React.FC<CommandBlockProps> = ({ label, lines }) => {
  const { language } = useSettings();
  const copy = LEARN_COPY[language];
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const resetTimer = useRef<number>();
  const text = lines.join('\n');

  useEffect(() => () => window.clearTimeout(resetTimer.current), []);

  const copyText = async () => {
    window.clearTimeout(resetTimer.current);
    try {
      await navigator.clipboard.writeText(text);
      setStatus('copied');
      resetTimer.current = window.setTimeout(() => setStatus('idle'), 1500);
    } catch {
      setStatus('failed');
    }
  };

  const Icon = status === 'copied' ? Check : Copy;

  return (
    <div className="min-w-0 space-y-1.5">
      <div className="flex items-center justify-between gap-3">
        <h3 className="min-w-0 text-sm font-semibold text-ink">{label}</h3>
        <button
          type="button"
          onClick={() => void copyText()}
          className="pressable inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-control px-3 text-sm font-medium text-accent hover:bg-surface-elevated"
        >
          <Icon className="size-4" aria-hidden="true" />
          {status === 'copied' ? copy.copied : copy.copy}
          <span className="sr-only">: {label}</span>
        </button>
      </div>
      <pre
        role="group"
        tabIndex={0}
        aria-label={copy.commandLabel(label)}
        className="overflow-x-auto rounded-control border border-hairline bg-canvas p-3 font-mono text-[13px] leading-relaxed text-ink"
      >
        <code>{text}</code>
      </pre>
      <p role="status" className={status === 'failed' ? 'text-sm text-risk-high-ink' : 'sr-only'}>
        {status === 'failed' && copy.copyFailed}
        {status === 'copied' && copy.copied}
      </p>
    </div>
  );
};

interface NetworkModuleViewProps {
  module: NetworkModule;
  onOpenLab: (id: LabId) => void;
}

export const NetworkModuleView: React.FC<NetworkModuleViewProps> = ({ module, onOpenLab }) => {
  const { language } = useSettings();
  const copy = LEARN_COPY[language];
  // The diagram is hidden from screen readers, so the same layout is also given as text.
  const layout = module.nodes.map(({ name, detail }) => (detail ? `${name} (${detail})` : name)).join(', ');

  return (
    <div className="animate-cg-fade-up pb-8 pt-1">
      <div className="grid gap-7 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:grid-rows-[auto_1fr] lg:gap-x-12">
        <ol className="space-y-6">
          {module.points.map((point, index) => (
            <li key={point.heading.en} className="grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-3">
              <span className="font-display text-xl font-bold leading-6 tabular-nums text-accent" aria-hidden="true">
                {index + 1}
              </span>
              <div className="min-w-0">
                <h3 className="font-semibold text-ink">{point.heading[language]}</h3>
                <p className="mt-1.5 max-w-[62ch] break-words text-[15px] leading-relaxed text-ink-secondary">
                  {point.body[language]}
                </p>
              </div>
            </li>
          ))}
        </ol>

        {/* Always dark, like the home page panel: it reads as equipment next to the explanation. */}
        <div className="dark min-w-0 space-y-5 self-start rounded-card border border-hairline-strong bg-surface-muted p-4 text-ink sm:p-6 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <TopologyRow nodes={module.nodes} crossed={module.nodes.length - 1} />
          <p className="sr-only">
            {copy.topology}: {layout}.
          </p>
          {module.commands.map((block) => (
            <CommandBlock key={block.label.en} label={block.label[language]} lines={block.lines} />
          ))}
        </div>

        <Button onClick={() => onOpenLab(module.labId)} className="w-full sm:w-auto sm:justify-self-start lg:self-start">
          {copy.openLab}
        </Button>
      </div>
    </div>
  );
};
