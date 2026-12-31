import React, { Fragment, memo, useMemo, useState } from 'react';
import { ExternalLink, Pause, Play } from 'lucide-react';
import { useSettings } from '../../../context/SettingsContext';
import { useTechFeed } from '../../../hooks/useTechFeed';
import { useTickerPlayback } from '../../../hooks/useTickerPlayback';
import { TECH_TIPS } from '../../../services/home/techTips';
import { canSwapNews, isMoving } from '../../../services/home/ticker';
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

/** Memoized, because every pause and hover renders the ticker again while its entries stay the same. */
const TickerGroup = memo<TickerGroupProps>(({ entries, clone = false }) => {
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
});

export const SlantedTechTicker: React.FC = () => {
  const { t, language, reducedMotion } = useSettings();
  const { holds, toggle, trackRef, viewportProps } = useTickerPlayback();
  const latestFeed = useTechFeed();
  const [feed, setFeed] = useState(latestFeed);
  if (feed !== latestFeed && canSwapNews(holds)) setFeed(latestFeed);
  const isStill = reducedMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const entries = useMemo(() => interleave(feed?.items ?? [], TECH_TIPS), [feed]);
  const updatedTime = feed?.updatedAt
    ? new Date(feed.updatedAt).toLocaleTimeString(language === 'id' ? 'id-ID' : 'en-US', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  return (
    <div className="overflow-x-hidden overflow-x-clip pb-5 pt-7 sm:pb-8 sm:pt-6">
      {/* Slightly wider than the page, so the rotation never exposes a corner. */}
      <div className="ticker-band -mx-2 flex border-y border-hairline-strong bg-surface px-2">
        {/* First in the tab order, so nobody has to pass every headline to reach it. */}
        <button
          type="button"
          onClick={toggle}
          aria-pressed={holds.paused}
          aria-label={t('tickerPause')}
          title={t(holds.paused ? 'tickerResume' : 'tickerPause')}
          className="ticker-toggle relative z-10 order-last -mr-2 grid w-14 shrink-0 place-items-center border-l border-hairline-strong pr-2 text-ink-secondary transition-colors duration-150 hover:bg-surface-elevated hover:text-ink focus-visible:-outline-offset-4 aria-pressed:border-accent-border aria-pressed:bg-accent-soft aria-pressed:text-accent"
        >
          {holds.paused ? <Play className="size-5" aria-hidden="true" /> : <Pause className="size-5" aria-hidden="true" />}
        </button>
        <div
          {...viewportProps}
          role="region"
          aria-label={t('tickerLabel')}
          // A still row scrolls sideways instead, which arrow keys can only do when it has focus.
          tabIndex={isStill ? 0 : undefined}
          className="ticker-viewport min-w-0 flex-1 touch-manipulation p-2 focus-visible:-outline-offset-2"
        >
          <div
            ref={trackRef}
            className="ticker-track relative flex w-max"
            style={{
              animationDuration: `${entries.length * SECONDS_PER_ENTRY}s`,
              animationPlayState: isMoving(holds) ? 'running' : 'paused',
            }}
          >
            {/* News arrives as new elements. Pushing the old ones aside would count as a page that jumps. */}
            <Fragment key={feed?.updatedAt ?? 'tips'}>
              <TickerGroup entries={entries} />
              <TickerGroup entries={entries} clone />
            </Fragment>
          </div>
        </div>
      </div>

      {/* Two lines tall on phones, so a longer status never pushes the page down. */}
      <p className="mx-auto mt-4 flex w-full max-w-7xl flex-wrap content-start justify-center gap-x-3 px-4 text-center text-xs leading-relaxed text-ink-muted max-sm:min-h-10 sm:mt-3 sm:justify-end sm:text-right sm:px-6 lg:px-8">
        {holds.paused && <span className="ticker-status font-semibold text-accent">{t('tickerPaused')}</span>}
        <span>{t(feed && !feed.available ? 'tickerFallback' : 'tickerSources')}</span>
        {updatedTime && <span>{t('tickerUpdated').replace('{time}', updatedTime)}</span>}
      </p>
    </div>
  );
};
