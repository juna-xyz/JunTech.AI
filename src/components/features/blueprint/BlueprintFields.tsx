import React, { useId, useState } from 'react';
import { HelpCircle } from 'lucide-react';
import { useSettings } from '../../../context/SettingsContext';
import { LIMITS } from '../../../services/blueprint/storage';

export const inputClass =
  'w-full min-w-0 min-h-11 rounded-control border border-control-line bg-surface px-3.5 py-2.5 text-base text-ink placeholder:text-ink-subtle';

/** Press feedback and hover for controls owned by this module. */
export const pressClass =
  'transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-elevated';

interface TextFieldProps {
  id?: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  maxLength: number;
  help?: string;
  placeholder?: string;
  required?: boolean;
  rows?: number;
  showCount?: boolean;
}

export const TextField: React.FC<TextFieldProps> = ({
  id,
  label,
  value,
  onChange,
  maxLength,
  help,
  placeholder,
  required = false,
  rows,
  showCount = false,
}) => {
  const { t } = useSettings();
  const autoId = useId();
  const fieldId = id ?? autoId;
  const helpId = `${fieldId}-help`;
  const shared = {
    id: fieldId,
    value,
    maxLength,
    placeholder,
    'aria-required': required || undefined,
    'aria-describedby': help ? helpId : undefined,
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      onChange(event.target.value),
  };

  return (
    <div className="min-w-0 space-y-1.5">
      <label htmlFor={fieldId} className="block text-sm font-semibold text-ink">
        {label}
        {required && <span className="font-normal text-ink-muted"> ({t('bpRequired')})</span>}
      </label>
      {rows ? (
        <textarea
          {...shared}
          rows={rows}
          // Grows with its content where the browser supports field-sizing
          style={{ minHeight: `${rows * 1.625 + 1.375}rem` }}
          className={`${inputClass} max-h-96 resize-y leading-relaxed [field-sizing:content]`}
        />
      ) : (
        <input {...shared} type="text" autoComplete="off" className={inputClass} />
      )}
      {(help || showCount) && (
        <div className="flex justify-between gap-3 text-sm text-ink-muted">
          <p id={helpId}>{help}</p>
          {showCount && (
            <p className="shrink-0 tabular-nums">
              {value.length} / {maxLength}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

interface ListFieldProps {
  label: string;
  items: string[];
  onChange: (items: string[]) => void;
  rows: number;
  placeholder?: string;
}

/** A textarea where every line is one item. */
export const ListField: React.FC<ListFieldProps> = ({ label, items, onChange, rows, placeholder }) => {
  const { t } = useSettings();
  return (
    <TextField
      label={label}
      help={t('bpOnePerLine')}
      value={items.join('\n')}
      onChange={(value) =>
        onChange(
          value
            .split('\n')
            .slice(0, LIMITS.listItems)
            .map((item) => item.slice(0, LIMITS.listItem))
        )
      }
      maxLength={LIMITS.listItem * LIMITS.listItems}
      rows={rows}
      placeholder={placeholder}
    />
  );
};

interface ToggleRowProps {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export const ToggleRow: React.FC<ToggleRowProps> = ({ label, description, checked, onChange }) => (
  <label className="flex min-h-11 min-w-0 flex-1 cursor-pointer items-start gap-3 py-2">
    <input
      type="checkbox"
      checked={checked}
      onChange={(event) => onChange(event.target.checked)}
      className="mt-0.5 size-5 shrink-0 accent-cta"
    />
    <span className="min-w-0">
      <span className="block break-words text-sm font-semibold text-ink">{label}</span>
      <span className="block break-words text-sm text-ink-muted">{description}</span>
    </span>
  </label>
);

interface GlossaryTermsProps {
  terms: Array<{ term: string; definition: string }>;
}

/** Definitions open in the page flow on tap, click, or keyboard, so they never overflow a small screen. */
export const GlossaryTerms: React.FC<GlossaryTermsProps> = ({ terms }) => {
  const panelId = useId();
  const [openTerm, setOpenTerm] = useState<string | null>(null);
  const active = terms.find((item) => item.term === openTerm);

  return (
    <div
      onKeyDown={(event) => {
        if (event.key === 'Escape' && openTerm) {
          event.stopPropagation();
          setOpenTerm(null);
        }
      }}
    >
      <div className="-ml-2 flex flex-wrap">
        {terms.map(({ term }) => (
          <button
            key={term}
            type="button"
            aria-expanded={openTerm === term}
            aria-controls={panelId}
            onClick={() => setOpenTerm(openTerm === term ? null : term)}
            className={`inline-flex min-h-11 items-center gap-1.5 rounded-control px-2 text-sm font-medium text-accent ${pressClass}`}
          >
            <HelpCircle className="size-4 shrink-0" aria-hidden="true" />
            {term}
          </button>
        ))}
      </div>
      <div id={panelId} role="status">
        {active && (
          <p className="rounded-control bg-surface-muted px-3.5 py-2.5 text-sm leading-relaxed text-ink-secondary">
            <strong className="font-semibold text-ink">{active.term}:</strong> {active.definition}
          </p>
        )}
      </div>
    </div>
  );
};

interface TabOption<T extends string> {
  id: T;
  label: string;
}

interface TabsProps<T extends string> {
  label: string;
  idPrefix: string;
  options: ReadonlyArray<TabOption<T>>;
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

const segmentClass =
  'min-h-11 rounded-badge px-3 text-sm font-semibold text-ink-muted transition-colors duration-150';
const segmentGroupClass = 'flex gap-1 rounded-control border border-hairline bg-surface-muted p-1';

export function Tabs<T extends string>({ label, idPrefix, options, value, onChange, className = '' }: TabsProps<T>) {
  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const index = options.findIndex((option) => option.id === value);
    const next = options[(index + step + options.length) % options.length];
    onChange(next.id);
    document.getElementById(`${idPrefix}-tab-${next.id}`)?.focus();
  };

  return (
    <div role="tablist" aria-label={label} onKeyDown={handleKeyDown} className={`${segmentGroupClass} ${className}`}>
      {options.map((option) => (
        <button
          key={option.id}
          id={`${idPrefix}-tab-${option.id}`}
          type="button"
          role="tab"
          aria-selected={option.id === value}
          aria-controls={`${idPrefix}-panel-${option.id}`}
          tabIndex={option.id === value ? 0 : -1}
          onClick={() => onChange(option.id)}
          className={`${segmentClass} min-w-0 flex-1 aria-selected:bg-brand-soft aria-selected:text-accent aria-selected:ring-1 aria-selected:ring-inset aria-selected:ring-brand-border`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

type ChoiceProps<T extends string> = Omit<TabsProps<T>, 'idPrefix'>;

export function Choice<T extends string>({ label, options, value, onChange, className = '' }: ChoiceProps<T>) {
  return (
    <div role="group" aria-label={label} className={`${segmentGroupClass} ${className}`}>
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={option.id === value}
          onClick={() => onChange(option.id)}
          className={`${segmentClass} min-w-11 flex-auto aria-pressed:bg-brand-soft aria-pressed:text-accent aria-pressed:ring-1 aria-pressed:ring-inset aria-pressed:ring-brand-border`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
