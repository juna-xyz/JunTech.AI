import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { NO_HOLDS, loopStartFor, togglePaused } from '../services/home/ticker';
import type { TickerHolds } from '../services/home/ticker';

const MOUSE_QUERY = '(hover: hover) and (pointer: fine)';

/** Collects the reasons for the ticker to stand still. Spread `viewportProps` on the box that clips the track. */
export function useTickerPlayback() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const pointerType = useRef('');
  const [holds, setHolds] = useState(NO_HOLDS);

  const hold = (change: Partial<TickerHolds>) => setHolds((current) => ({ ...current, ...change }));

  const hasKeyboardFocus = () => {
    const active = document.activeElement;
    return !!active && !!viewportRef.current?.contains(active) && active.matches(':focus-visible');
  };

  const toggle = () => {
    // Safari leaves the focus on a headline when the button is clicked.
    const focusStays = hasKeyboardFocus();
    setHolds((current) => togglePaused(current, focusStays));
  };

  useEffect(() => {
    if (!viewportRef.current) return;
    // A busy page can report several changes at once, oldest first.
    const observer = new IntersectionObserver((entries) =>
      hold({ offscreen: !entries[entries.length - 1].isIntersecting })
    );
    observer.observe(viewportRef.current);
    // A browser may never report that the pointer or the focus left while another tab was open.
    const release = () => {
      if (document.hidden) hold({ hovered: false, focused: false });
    };
    document.addEventListener('visibilitychange', release);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', release);
    };
  }, []);

  /** The running loop. With reduced motion there is none, and the row scrolls sideways instead. */
  const getLoop = () => trackRef.current?.getAnimations()[0];

  /** Tapping a link focuses it too, and that focus stays. Only keyboard focus may hold the ticker. */
  const showFocusedLink = ({ target }: React.FocusEvent<HTMLElement>) => {
    if (!target.matches(':focus-visible')) return;
    // Paused before the loop moves, or it would drift past the link until the pause takes effect.
    flushSync(() => hold({ focused: true }));
    const track = trackRef.current;
    const loop = getLoop();
    const timing = loop?.effect?.getComputedTiming();
    if (!track?.parentElement || !loop || !timing) return;
    const start = loopStartFor({ left: target.offsetLeft, width: target.offsetWidth }, timing.progress ?? 0, {
      loopWidth: track.offsetWidth / 2,
      // Without the 8px of padding on each side.
      viewWidth: track.parentElement.clientWidth - 16,
    });
    loop.currentTime = start * Number(timing.duration);
  };

  return {
    holds,
    toggle,
    trackRef,
    viewportProps: {
      ref: viewportRef,
      onFocus: showFocusedLink,
      onBlur: () => hold({ focused: false }),
      // A tapped element stays hovered on touch screens, and some browsers even report a mouse there.
      onPointerEnter: (event: React.PointerEvent) =>
        hold({ hovered: event.pointerType === 'mouse' && window.matchMedia(MOUSE_QUERY).matches }),
      onPointerLeave: () => hold({ hovered: false }),
      // Browsers without overflow: clip can still scroll the box, for example through find in page.
      onScroll: ({ currentTarget }: React.UIEvent) => {
        if (getLoop()) currentTarget.scrollLeft = 0;
      },
      onPointerDown: (event: React.PointerEvent) => {
        pointerType.current = event.pointerType;
      },
      // A shortcut for touch screens. The button does the same for everyone.
      onClick: ({ target }: React.MouseEvent) => {
        if (pointerType.current !== 'mouse' && getLoop() && !(target as Element).closest('a')) toggle();
      },
    },
  };
}
