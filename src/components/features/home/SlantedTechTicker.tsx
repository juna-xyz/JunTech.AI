import React, { useState } from 'react';
import { ExternalLink, Pause, Play } from 'lucide-react';
import { useSettings } from '../../../context/SettingsContext';
import { useTechFeed } from '../../../hooks/useTechFeed';
import { TECH_TIPS } from '../../../services/home/techTips';
import type { TechFeedItem, TechTip } from '../../../types';

type TickerEntry = { kind: 'news'; item: TechFeedItem } | { kind: 'tip'; tip: TechTip };

const SECONDS_PER_ENTRY = 7;
const TAG_CLASS = 'rounded-badge border px-1.5 py-0.5 text-xs font-semibold';

function interleave(news: TechFeedItem[], tips: TechTip[]): TickerEntry[] {
  return Array.from({ length: Math.max(news.length, tips.length) }).flatMap((_, index) => {
    const pair: TickerEntry[] = [];
    if (news[index]) pair.push({ kind: 'news', item: news[index] });
    if (tips[index]) pair.push({ kind: 'tip', tip: tips[index] });
    return pair;
  });
}

interface TickerGroupProps {
  entries: TickerEntry[];
  /** The visual copy that closes the loop. Hidden from keyboard and screen readers. */
  clone?: boolean;
}

const TickerGroup: React.FC<TickerGroupProps> = ({ entries, clone = false }) => {
  const { t, language } = useSettings();

  return (
    <ul aria-hidden={clone || undefined} className={`flex shrink-0 items-center gap-8 pr-8${clone ? ' ticker-clone' : ''}`}>
      {entries.map((entry) =>
        entry.kind === 'news' ? (
          <li key={entry.item.id}>
            <a
              href={entry.item.url}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={clone ? -1 : undefined}
              // A click must not leave focus inside an aria-hidden list.
              onMouseDown={clone ? (event) => event.preventDefault() : undefined}
              className="group inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-control text-sm"
            >
              <span className={`${TAG_CLASS} border-accent-border bg-accent-soft text-accent`}>{t('tickerNews')}</span>
              <span className="font-medium text-ink underline-offset-4 group-hover:underline">{entry.item.title}</span>
              <span className="text-ink-muted">{entry.item.source}</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-ink-muted" aria-hidden="true" />
            </a>
          </li>
        ) : (
          <li key={entry.tip.id} className="flex min-h-11 items-center gap-2 whitespace-nowrap text-sm">
            <span className={`${TAG_CLASS} border-hairline-strong text-ink-muted`}>{t('tickerTip')}</span>
            <span className="text-ink">{entry.tip.text[language]}</span>
          </li>
        )
      )}
    </ul>
  );
};

export const SlantedTechTicker: React.FC = () => {
  const { t, language } = useSettings();
  const feed = useTechFeed();
  const [paused, setPaused] = useState(false);
  const entries = interleave(feed?.items ?? [], TECH_TIPS);
  const updatedTime = feed?.updatedAt
    ? new Date(feed.updatedAt).toLocaleTimeString(language === 'id' ? 'id-ID' : 'en-US', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;
  const ToggleIcon = paused ? Play : Pause;

  return (
    <div className={`overflow-x-clip pb-8 pt-6${paused ? ' ticker-paused' : ''}`}>
      {/* Slightly wider than the page, so the rotation never exposes a corner. */}
      <div className="ticker-band -mx-2 flex border-y border-hairline-strong bg-surface px-2">
        <button
          type="button"
          onClick={() => setPaused((value) => !value)}
          aria-label={t(paused ? 'tickerPlay' : 'tickerPause')}
          className="ticker-toggle order-last grid w-14 shrink-0 place-items-center border-l border-hairline-strong text-ink-secondary transition-colors hover:bg-surface-elevated hover:text-ink focus-visible:-outline-offset-4 sm:w-16"
        >
          <ToggleIcon className="size-4" aria-hidden="true" />
        </button>
        <div
          role="region"
          aria-label={t('tickerLabel')}
          tabIndex={0}
          className="ticker-viewport min-w-0 flex-1 overflow-hidden p-2 focus-visible:-outline-offset-2"
          onBlur={(event) => {
            // Focusing an offscreen link scrolls this box. Undo that, or the loop stays offset.
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
              event.currentTarget.scrollLeft = 0;
            }
          }}
        >
          <div className="ticker-track flex w-max" style={{ animationDuration: `${entries.length * SECONDS_PER_ENTRY}s` }}>
            <TickerGroup entries={entries} />
            <TickerGroup entries={entries} clone />
          </div>
        </div>
      </div>

      <p className="mx-auto mt-5 flex w-full max-w-7xl flex-wrap justify-end gap-x-3 px-4 text-right text-xs leading-relaxed text-ink-muted sm:mt-3 sm:px-6 lg:px-8">
        <span>{t(feed && !feed.available ? 'tickerFallback' : 'tickerSources')}</span>
        {updatedTime && <span>{t('tickerUpdated').replace('{time}', updatedTime)}</span>}
      </p>
    </div>
  );
};
