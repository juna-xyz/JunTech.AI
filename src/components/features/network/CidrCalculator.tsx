import React, { useId, useRef, useState } from 'react';
import { useSettings } from '../../../context/SettingsContext';
import { CALC_COPY, fillCopy, formatCount, type CalcCopy } from '../../../i18n/network/calc';
import {
  describeSubnet,
  formatIpv4,
  parseCidr,
  parseIpv4,
  parsePrefix,
  type SubnetInfo,
} from '../../../services/network/subnetCalculator';
import { Button } from '../../ui/Button';
import { Card } from '../../ui/Card';
import { inputClass } from '../blueprint/BlueprintFields';
import { BitStrip } from './BitStrip';

const EXAMPLE_IP = '192.168.10.37';
const TEXT_PROPS = { type: 'text', autoComplete: 'off', autoCapitalize: 'none', spellCheck: false } as const;
const getIpProblem = (text: string, copy: CalcCopy) => {
  const [address, suffix] = text.trim().split('/');
  if (/(^|\.)0\d/.test(address)) return copy.ipLeadingZero;
  if (suffix !== undefined && parseIpv4(address) !== null) return copy.ipSuffixInvalid;
  return fillCopy(copy.ipInvalid, { example: EXAMPLE_IP });
};

const Results: React.FC<{ info: SubnetInfo; copy: CalcCopy }> = ({ info, copy }) => {
  const { language } = useSettings();
  const noBroadcast = info.prefix === 32 ? copy.broadcastNone32 : copy.broadcastNone31;
  const rows = [
    { label: copy.networkLabel, hint: copy.networkHint, value: info.network },
    { label: copy.broadcastLabel, hint: copy.broadcastHint, value: info.broadcast ?? noBroadcast },
    { label: copy.maskLabel, hint: copy.maskHint, value: info.mask },
    { label: copy.wildcardLabel, hint: copy.wildcardHint, value: info.wildcard },
    { label: copy.totalLabel, value: formatCount(info.totalAddresses, language) },
    { label: copy.scopeLabel, value: copy[`scope_${info.scope}`] },
    { label: copy.classLabel, hint: copy.classHint, value: fillCopy(copy.classValue, { letter: info.addressClass }) },
  ];

  return (
    <Card>
      <h3 className="sr-only">{copy.resultsTitle}</h3>
      <dl className="grid sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] sm:gap-x-6">
        <div className="pb-4">
          <dt className="text-sm font-medium text-ink-muted">{copy.rangeLabel}</dt>
          <dd className="mt-1 flex flex-wrap items-baseline gap-x-2 text-2xl font-bold tabular-nums text-ink">
            <span className="whitespace-nowrap">{info.firstHost}</span>
            {info.lastHost !== info.firstHost && (
              <>
                <span className="text-base font-normal text-ink-muted">{copy.rangeTo}</span>
                <span className="whitespace-nowrap">{info.lastHost}</span>
              </>
            )}
          </dd>
        </div>
        <div className="pb-4">
          <dt className="text-sm font-medium text-ink-muted">{copy.usableLabel}</dt>
          <dd className="mt-1 break-words text-3xl font-bold tabular-nums text-accent">
            {formatCount(info.usableHosts, language)}
          </dd>
        </div>
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex flex-col gap-1 border-t border-hairline py-2.5 sm:col-span-2 sm:flex-row sm:justify-between sm:gap-6"
          >
            <dt className="min-w-0 text-sm text-ink-muted sm:flex-1">
              <span className="font-semibold text-ink-secondary">{row.label}</span>
              {row.hint && <span className="block">{row.hint}</span>}
            </dt>
            <dd className="min-w-0 text-base tabular-nums text-ink sm:max-w-[55%] sm:text-right">{row.value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
};

export const CidrCalculator: React.FC = () => {
  const { language } = useSettings();
  const copy = CALC_COPY[language];
  const id = useId();
  const ipRef = useRef<HTMLInputElement>(null);
  const [ipText, setIpText] = useState(EXAMPLE_IP);
  const [prefix, setPrefix] = useState(26);
  // Holds what is being typed in the small box, which may not be a prefix yet.
  const [prefixDraft, setPrefixDraft] = useState<string | null>(null);

  const cidr = parseCidr(ipText);
  const ip = cidr?.ip ?? parseIpv4(ipText);
  const shownPrefix = cidr?.prefix ?? prefix;
  const info = ip === null ? null : describeSubnet(ip, shownPrefix);
  const ipProblem = info ? '' : getIpProblem(ipText, copy);
  const isPrefixWrong = prefixDraft !== null && parsePrefix(prefixDraft) === null;

  const changePrefix = (next: number) => {
    setPrefix(next);
    setIpText((text) => text.split('/')[0]);
  };

  const splitCidr = (text: string) => {
    const parsed = parseCidr(text);
    if (!parsed) return false;
    setIpText(formatIpv4(parsed.ip));
    setPrefix(parsed.prefix);
    setPrefixDraft(null);
    return true;
  };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-8">
      <Card className="space-y-6">
        <div className="space-y-1.5">
          <label htmlFor={`${id}-ip`} className="block text-sm font-semibold text-ink">
            {copy.ipLabel}
          </label>
          <input
            ref={ipRef}
            id={`${id}-ip`}
            {...TEXT_PROPS}
            value={ipText}
            maxLength={24}
            aria-invalid={ipProblem ? true : undefined}
            aria-describedby={`${id}-ip-error ${id}-ip-help`}
            onChange={(event) => setIpText(event.target.value)}
            onPaste={(event) => {
              if (splitCidr(event.clipboardData.getData('text'))) event.preventDefault();
            }}
            onBlur={() => splitCidr(ipText)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') splitCidr(ipText);
            }}
            className={`${inputClass} tabular-nums aria-[invalid=true]:border-risk-high`}
          />
          <p id={`${id}-ip-error`} role="status" className="text-sm font-medium text-risk-high-ink">
            {ipProblem}
          </p>
          <p id={`${id}-ip-help`} className="text-sm leading-relaxed text-ink-muted">
            {copy.ipHelp}
          </p>
        </div>

        <div className="space-y-2">
          <label htmlFor={`${id}-range`} className="block text-sm font-semibold text-ink">
            {copy.prefixLabel}
          </label>
          <div className="flex items-center justify-between gap-3">
            <p aria-hidden="true" className="text-4xl font-bold tabular-nums text-ink">
              /{shownPrefix}
            </p>
            <input
              {...TEXT_PROPS}
              inputMode="numeric"
              maxLength={3}
              aria-label={copy.prefixTypeLabel}
              aria-invalid={isPrefixWrong || undefined}
              aria-describedby={`${id}-prefix-error`}
              value={prefixDraft ?? String(shownPrefix)}
              onFocus={(event) => event.target.select()}
              onChange={(event) => {
                setPrefixDraft(event.target.value);
                const next = parsePrefix(event.target.value);
                if (next !== null) changePrefix(next);
              }}
              onBlur={() => setPrefixDraft(null)}
              className={`${inputClass} !w-20 text-center tabular-nums aria-[invalid=true]:border-risk-high`}
            />
          </div>
          <input
            id={`${id}-range`}
            type="range"
            min={0}
            max={32}
            value={shownPrefix}
            aria-valuetext={`/${shownPrefix}`}
            onChange={(event) => {
              setPrefixDraft(null);
              changePrefix(Number(event.target.value));
            }}
            className="h-11 w-full cursor-pointer accent-cta"
          />
          <p id={`${id}-prefix-error`} role="status" className="text-sm font-medium text-risk-high-ink">
            {isPrefixWrong && fillCopy(copy.prefixInvalid, { prefix: shownPrefix })}
          </p>
          <p className="text-sm leading-relaxed text-ink-muted">{copy.prefixHelp}</p>
        </div>
      </Card>

      <div className="min-w-0 space-y-6">
        {info ? (
          <>
            <BitStrip info={info} copy={copy} />
            <Results info={info} copy={copy} />
          </>
        ) : (
          <Card padding="lg" className="flex flex-col items-start gap-3">
            <h3 className="text-lg font-semibold text-ink">{copy.emptyTitle}</h3>
            <p className="max-w-[52ch] text-base leading-relaxed text-ink-muted">{copy.emptyBody}</p>
            <Button
              variant="outline"
              onClick={() => {
                setIpText(EXAMPLE_IP);
                // This button unmounts, so focus moves somewhere that stays.
                ipRef.current?.focus();
              }}
            >
              {fillCopy(copy.useExample, { example: EXAMPLE_IP })}
            </Button>
          </Card>
        )}
      </div>
    </div>
  );
};
