const SETTLE_MS = 150;

/** Calls back once the element has stopped changing size, so dragging a window edge does not redraw every frame. */
export function observeResize(element: HTMLElement, onResize: () => void): () => void {
  const getSize = () => `${element.clientWidth}x${element.clientHeight}`;
  let lastSize = getSize();
  let timer = 0;
  // The observer also reports the starting size, which the caller has already drawn.
  const observer = new ResizeObserver(() => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      if (getSize() === lastSize) return;
      lastSize = getSize();
      onResize();
    }, SETTLE_MS);
  });
  observer.observe(element);
  return () => {
    window.clearTimeout(timer);
    observer.disconnect();
  };
}
