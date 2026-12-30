import React, { useEffect, useRef } from 'react';
import type { ActiveTab } from '../../types';
import { useSettings } from '../../context/SettingsContext';
import { observeResize } from './observeResize';

/** One woven ring: strands that swing around a circle, each a little out of phase with the last. */
interface Ring {
  radius: number;
  depth: number;
  waves: number;
  swell: number;
}

const STRANDS = 14;
const MORPH_MS = 800;
const INKS = ['--color-accent-border', '--color-hairline-strong', '--color-accent-border'];
const LINE_OPACITY = 0.5;

/** Every area has its own engraving, like the values in one banknote series. */
const PLATES: Record<ActiveTab, Ring[]> = {
  home: [
    { radius: 0.3, depth: 0.1, waves: 6, swell: 12 },
    { radius: 0.62, depth: 0.12, waves: 12, swell: 6 },
    { radius: 0.93, depth: 0.07, waves: 24, swell: 8 },
  ],
  blueprint: [
    { radius: 0.26, depth: 0.16, waves: 4, swell: 4 },
    { radius: 0.62, depth: 0.14, waves: 8, swell: 16 },
    { radius: 0.93, depth: 0.07, waves: 32, swell: 4 },
  ],
  cysec: [
    { radius: 0.34, depth: 0.05, waves: 18, swell: 6 },
    { radius: 0.6, depth: 0.15, waves: 9, swell: 9 },
    { radius: 0.92, depth: 0.08, waves: 18, swell: 3 },
  ],
  network: [
    { radius: 0.24, depth: 0.12, waves: 5, swell: 10 },
    { radius: 0.58, depth: 0.1, waves: 20, swell: 5 },
    { radius: 0.9, depth: 0.1, waves: 10, swell: 20 },
  ],
};

/** Adds one ring to the path. Both plates sit on a screen edge, so only the visible arc is drawn. */
function traceRing(path: Path2D, ring: Ring, x: number, y: number, size: number, from: number, to: number, steps: number) {
  for (let strand = 0; strand < STRANDS; strand += 1) {
    const phase = (strand / STRANDS) * Math.PI * 2;
    for (let step = 0; step <= steps; step += 1) {
      const angle = from + ((to - from) * step) / steps;
      const swing = ring.depth * (0.62 + 0.38 * Math.cos(ring.swell * angle)) * Math.sin(ring.waves * angle + phase);
      const distance = size * (ring.radius + swing);
      path[step === 0 ? 'moveTo' : 'lineTo'](x + Math.cos(angle) * distance, y + Math.sin(angle) * distance);
    }
  }
}

function drawPlates(canvas: HTMLCanvasElement, rings: Ring[], isMoving: boolean) {
  const context = canvas.getContext('2d');
  if (!context) return;
  const { clientWidth: width, clientHeight: height } = canvas;
  const ratio = Math.min(window.devicePixelRatio, 2);
  // Setting the size also clears the canvas, so it only happens after a real resize.
  if (canvas.width !== Math.round(width * ratio)) canvas.width = Math.round(width * ratio);
  if (canvas.height !== Math.round(height * ratio)) canvas.height = Math.round(height * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, width, height);
  context.lineWidth = 0.75;
  context.globalAlpha = LINE_OPACITY;

  const styles = getComputedStyle(canvas);
  const size = Math.min(Math.max(width * 0.4, 250), 640);
  const steps = isMoving ? 80 : 180;
  rings.forEach((ring, index) => {
    // One path for all strands, so crossings do not get darker than the lines.
    const path = new Path2D();
    traceRing(path, ring, width, height * 0.18, size, Math.PI / 2, Math.PI * 1.5, steps * 2);
    traceRing(path, ring, 0, height, size * 0.7, -Math.PI / 2, 0, steps);
    context.strokeStyle = styles.getPropertyValue(INKS[index]);
    context.stroke(path);
  });
}

/** Guilloche lines, the pattern that proves a banknote or certificate is genuine. */
export const EngravedBackground: React.FC<{ tab: ActiveTab }> = ({ tab }) => {
  const { theme, reducedMotion } = useSettings();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const shownRef = useRef(PLATES[tab]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const from = shownRef.current;
    const target = PLATES[tab];
    const start = performance.now();

    const morph = (time: number) => {
      const progress = reducedMotion || from === target ? 1 : Math.min(Math.max(time - start, 0) / MORPH_MS, 1);
      const eased = 1 - (1 - progress) ** 4;
      const mix = (index: number, key: keyof Ring) => from[index][key] + (target[index][key] - from[index][key]) * eased;
      shownRef.current =
        progress === 1
          ? target
          : target.map((_, index) => ({
              radius: mix(index, 'radius'),
              depth: mix(index, 'depth'),
              waves: mix(index, 'waves'),
              swell: mix(index, 'swell'),
            }));
      drawPlates(canvas, shownRef.current, progress < 1);
      if (progress < 1) frame = requestAnimationFrame(morph);
    };
    // One frame later, because the theme class on <html> changes after this effect.
    let frame = requestAnimationFrame(morph);

    const stopObserving = observeResize(canvas, () => drawPlates(canvas, shownRef.current, false));
    return () => {
      cancelAnimationFrame(frame);
      stopObserving();
    };
  }, [tab, theme, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="backdrop pointer-events-none fixed inset-x-0 top-0 -z-10 h-lvh w-full"
    />
  );
};
