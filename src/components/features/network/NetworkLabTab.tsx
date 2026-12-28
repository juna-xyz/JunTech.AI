import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Check, CheckCircle2, Circle } from 'lucide-react';
import { useSettings } from '../../../context/SettingsContext';
import { fillCopy } from '../../../i18n/network/calc';
import { LAB_COPY } from '../../../i18n/network/lab';
import {
  LAB_SCENARIOS,
  createSession,
  getPrompt,
  getScenario,
  gradeSession,
  runCommand,
  type LabSession,
} from '../../../services/network/cliSimulator';
import { clearProgress, findUnsolved, loadProgress, saveSolved } from '../../../services/network/labProgress';
import type { LabId } from '../../../services/network/labTypes';
import { Button } from '../../ui/Button';
import { TopologyRow } from '../../ui/TopologyRow';
import { LEVEL_KEYS, LabList, VENDOR_NAMES } from './LabList';
import { LabTerminal } from './LabTerminal';

const HISTORY_LIMIT = 50;

interface NetworkLabTabProps {
  initialLabId: LabId | null;
  onConsumeInitialLab: () => void;
}

export const NetworkLabTab: React.FC<NetworkLabTabProps> = ({ initialLabId, onConsumeInitialLab }) => {
  const { language } = useSettings();
  const copy = LAB_COPY[language];
  const checklistId = useId();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const consumedLab = useRef<LabId | null>(null);
  const [solved, setSolved] = useState<LabId[]>(loadProgress);
  const [activeId, setActiveId] = useState<LabId>(
    () => initialLabId ?? findUnsolved(loadProgress())?.id ?? LAB_SCENARIOS[0].id
  );
  const [sessions, setSessions] = useState<Partial<Record<LabId, LabSession>>>({});
  const [histories, setHistories] = useState<Partial<Record<LabId, string[]>>>({});
  const [announcement, setAnnouncement] = useState('');

  const session = useMemo(() => sessions[activeId] ?? createSession(activeId), [sessions, activeId]);
  const scenario = getScenario(activeId);
  const { objectives, isSolved } = gradeSession(session);
  const stop = isSolved ? { index: scenario.nodes.length - 1, ok: true } : { index: scenario.brokenLink, ok: false };
  const nextLab = findUnsolved(solved, activeId);

  const selectLab = (id: LabId) => {
    setActiveId(id);
    setAnnouncement('');
  };

  // The ref keeps a repeated effect run from consuming the same request twice.
  useEffect(() => {
    if (initialLabId && consumedLab.current !== initialLabId) {
      setActiveId(initialLabId);
      setAnnouncement('');
      onConsumeInitialLab();
    }
    consumedLab.current = initialLabId;
  }, [initialLabId, onConsumeInitialLab]);

  const apply = (input: string, isRemembered = true) => {
    const next = runCommand(session, input, language);
    if (next === session) return;
    setSessions((current) => ({ ...current, [activeId]: next }));
    const remember = (past: string[] = []) => [...past, input.trim()].slice(-HISTORY_LIMIT);
    if (isRemembered) setHistories((current) => ({ ...current, [activeId]: remember(current[activeId]) }));

    const after = gradeSession(next);
    const justSolved = after.isSolved && !isSolved;
    const changes = after.objectives
      .filter((item, index) => item.isMet !== objectives[index].isMet)
      .map((item) => fillCopy(item.isMet ? copy.announceMet : copy.announceNotMet, { label: item.label[language] }));
    if (justSolved) changes.push(`${copy.solvedTitle}.`);
    setAnnouncement(/^reset(\s|$)/i.test(input.trim()) ? copy.announceReset : changes.join(' '));

    if (justSolved) {
      const stored = saveSolved(activeId);
      // Merged so results from this visit survive storage that refuses to save.
      setSolved((current) => Array.from(new Set([...current, ...stored])));
    }
  };

  const clearSolved = () => {
    clearProgress();
    setSolved([]);
    setAnnouncement('');
    // A finished scenario would otherwise stay green while the list says it is not done.
    setSessions((current) =>
      Object.fromEntries(Object.entries(current).filter(([, item]) => item && !gradeSession(item).isSolved))
    );
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[16rem_minmax(0,1fr)] lg:items-start lg:gap-8">
      <LabList activeId={activeId} solved={solved} onSelect={selectLab} onClear={clearSolved} />

      <div className="min-w-0 space-y-5">
        <div>
          <h2 ref={titleRef} tabIndex={-1} className="text-balance text-2xl font-bold tracking-tight text-ink">
            {scenario.title[language]}
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            {VENDOR_NAMES[scenario.vendor]} · {copy[LEVEL_KEYS[scenario.level]]}
          </p>
        </div>

        <dl className="grid gap-4 md:grid-cols-2 md:gap-8">
          {([['symptom', scenario.symptom], ['goal', scenario.goal]] as const).map(([term, text]) => (
            <div key={term} className="border-t border-hairline-strong pt-3">
              <dt className="text-sm font-semibold text-ink">{copy[term]}</dt>
              <dd className="mt-1 text-pretty text-base leading-relaxed text-ink-secondary">{text[language]}</dd>
            </div>
          ))}
        </dl>

        <div className="dark space-y-6 rounded-card border border-hairline-strong bg-surface-muted p-4 text-ink sm:p-6">
          <div>
            <TopologyRow nodes={scenario.nodes} crossed={stop.index} stop={stop} />
            <p className={`mt-3 text-center text-sm ${isSolved ? 'text-risk-low-ink' : 'text-ink-muted'}`}>
              {isSolved
                ? copy.topologyFixed
                : fillCopy(copy.topologyBroken, {
                    from: scenario.nodes[scenario.brokenLink].name,
                    to: scenario.nodes[scenario.brokenLink + 1].name,
                  })}
            </p>
          </div>

          <LabTerminal
            key={activeId}
            lines={session.lines}
            prompt={getPrompt(session.device)}
            starters={scenario.starters}
            history={histories[activeId] ?? []}
            onRun={apply}
            onClear={() => apply('clear', false)}
          />

          {isSolved && (
            <div className="flex flex-col gap-3 rounded-control border border-risk-low-border bg-risk-low-soft p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-start gap-3 text-sm text-ink-secondary">
                <CheckCircle2 className="size-5 shrink-0 text-risk-low-ink" aria-hidden="true" />
                <span>
                  <strong className="block text-base font-semibold text-ink">{copy.solvedTitle}</strong>
                  {copy.solvedBody}
                </span>
              </p>
              {nextLab ? (
                <Button
                  onClick={() => {
                    // The button disappears with this lab, so focus moves to the new title.
                    flushSync(() => selectLab(nextLab.id));
                    titleRef.current?.focus();
                  }}
                >
                  {fillCopy(copy.nextLab, { title: nextLab.title[language] })}
                </Button>
              ) : (
                <p className="text-sm font-semibold text-ink">{copy.allSolved}</p>
              )}
            </div>
          )}

          <section aria-labelledby={checklistId}>
            <h3 id={checklistId} className="text-sm font-semibold text-ink">
              {copy.objectives}
            </h3>
            <ul className="mt-2 space-y-2">
              {objectives.map((item) => {
                const Icon = item.isMet ? Check : Circle;
                return (
                  <li key={item.id} className="flex items-start gap-2.5 text-sm leading-relaxed">
                    <Icon
                      className={`mt-0.5 size-4 shrink-0 ${item.isMet ? 'text-risk-low-ink' : 'text-ink-muted'}`}
                      aria-hidden="true"
                    />
                    <span className={item.isMet ? 'text-ink' : 'text-ink-secondary'}>
                      {item.label[language]}
                      <span className="sr-only">, {item.isMet ? copy.met : copy.notMet}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
          <p role="status" className="sr-only">
            {announcement}
          </p>
        </div>
      </div>
    </div>
  );
};
