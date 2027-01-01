/** Every reason the news ticker can stand still. It moves only while none of them applies. */
export interface TickerHolds {
  /** Chosen with the button or a tap, so only the visitor undoes it. */
  paused: boolean;
  hovered: boolean;
  focused: boolean;
  offscreen: boolean;
}

export const NO_HOLDS: TickerHolds = { paused: false, hovered: false, focused: false, offscreen: false };

export const isMoving = (holds: TickerHolds): boolean => !Object.values(holds).some(Boolean);

/**
 * Resuming also drops a temporary hold that the browser never ended, so one press always works.
 * Only a headline that really has keyboard focus (`focusStays`) keeps its hold.
 */
export const togglePaused = (holds: TickerHolds, focusStays = false): TickerHolds =>
  holds.paused ? { ...NO_HOLDS, focused: focusStays, offscreen: holds.offscreen } : { ...holds, paused: true };

/** Fresh news waits while a headline is being read, and never removes a link that has focus. */
export const canSwapNews = (holds: TickerHolds): boolean => isMoving(holds) || (holds.offscreen && !holds.focused);

/** The loop position (0 to 1) that shows a whole link. A link already in view leaves it unchanged. */
export function loopStartFor(
  link: { left: number; width: number },
  progress: number,
  { loopWidth, viewWidth }: { loopWidth: number; viewWidth: number }
): number {
  const left = link.left - progress * loopWidth;
  return left >= 0 && left + link.width <= viewWidth ? progress : link.left / loopWidth;
}
