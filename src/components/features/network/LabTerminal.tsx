import React, { useId, useLayoutEffect, useRef, useState } from 'react';
import { useSettings } from '../../../context/SettingsContext';
import { LAB_COPY } from '../../../i18n/network/lab';
import { MAX_COMMAND_LENGTH, type TerminalLine } from '../../../services/network/cliSimulator';
import { inputClass } from '../blueprint/BlueprintFields';
import { Button } from '../../ui/Button';

const HELPERS = ['help', 'hint', 'reset'];

const Line: React.FC<{ line: TerminalLine }> = ({ line }) => {
  if (line.kind === 'input') {
    return (
      <div>
        <span className="text-ink-muted">{line.prompt} </span>
        <span className="text-ink">{line.text}</span>
      </div>
    );
  }
  // Guide lines are sentences, so they wrap. Command output keeps its columns and scrolls sideways.
  return <div className={line.kind === 'guide' ? 'whitespace-pre-wrap text-accent' : 'text-ink-secondary'}>{line.text}</div>;
};

interface LabTerminalProps {
  lines: TerminalLine[];
  prompt: string;
  starters: string[];
  /** Earlier commands, oldest first. */
  history: string[];
  onRun: (command: string) => void;
  onClear: () => void;
}

export const LabTerminal: React.FC<LabTerminalProps> = ({ lines, prompt, starters, history, onRun, onClear }) => {
  const { language } = useSettings();
  const copy = LAB_COPY[language];
  const inputId = useId();
  const promptId = useId();
  const logRef = useRef<HTMLDivElement>(null);
  const unsentRef = useRef('');
  const [value, setValue] = useState('');
  const [cursor, setCursor] = useState<number | null>(null);

  // Scrolls the log itself, since scrollIntoView would also move the page.
  useLayoutEffect(() => {
    const log = logRef.current;
    if (!log) return;
    log.scrollTop = log.scrollHeight;
    log.scrollLeft = 0;
  }, [lines]);

  const recall = (step: -1 | 1) => {
    if (cursor === null && (step === 1 || history.length === 0)) return;
    if (cursor === null) unsentRef.current = value;
    const next = cursor === null ? history.length - 1 : Math.max(0, cursor + step);
    const isPastNewest = next >= history.length;
    setCursor(isPastNewest ? null : next);
    setValue(isPastNewest ? unsentRef.current : history[next]);
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!value.trim()) return;
    onRun(value);
    setValue('');
    setCursor(null);
  };

  return (
    <div
      className="min-w-0 space-y-3"
      onKeyDown={(event) => {
        if (!event.ctrlKey || event.key.toLowerCase() !== 'l') return;
        event.preventDefault();
        onClear();
      }}
    >
      <p className="text-pretty text-sm leading-relaxed text-ink-muted">{copy.notice}</p>

      <div
        ref={logRef}
        role="log"
        aria-label={copy.terminalLabel}
        tabIndex={0}
        className="h-72 overflow-auto whitespace-pre rounded-control border border-hairline-strong bg-canvas p-3 font-mono text-[13px] leading-relaxed sm:h-[22rem]"
      >
        {lines.length === 0 ? (
          <div className="whitespace-pre-wrap text-accent">{copy.terminalStart}</div>
        ) : (
          lines.map((line) => <Line key={line.id} line={line} />)
        )}
      </div>

      <form onSubmit={submit}>
        <label htmlFor={inputId} className="sr-only">
          {copy.commandLabel}
        </label>
        <p id={promptId} className="mb-1.5 break-all font-mono text-[13px] text-ink-muted">
          {prompt}
        </p>
        <div className="flex gap-2">
          <input
            id={inputId}
            aria-describedby={promptId}
            type="text"
            value={value}
            maxLength={MAX_COMMAND_LENGTH}
            autoCapitalize="none"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="go"
            onChange={(event) => {
              setValue(event.target.value);
              setCursor(null);
            }}
            onKeyDown={(event) => {
              if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
              event.preventDefault();
              recall(event.key === 'ArrowUp' ? -1 : 1);
            }}
            className={`${inputClass} font-mono`}
          />
          <Button type="submit" className="shrink-0">
            {copy.run}
          </Button>
        </div>
      </form>

      {/* No focus moves to the input here, so tapping a command does not open the on-screen keyboard. */}
      <div role="group" aria-label={copy.quickCommands} className="flex flex-wrap gap-2">
        {[...starters, ...HELPERS].map((command) => (
          <button
            key={command}
            type="button"
            onClick={() => {
              setCursor(null);
              onRun(command);
            }}
            className="pressable min-h-11 min-w-11 rounded-control border border-hairline-strong bg-surface px-3 font-mono text-[13px] text-ink-secondary hover:border-control-line hover:text-ink"
          >
            {command}
          </button>
        ))}
      </div>
    </div>
  );
};
