import React, { useEffect, useRef } from 'react';
import type { ActiveTab } from '../../types';
import { useSettings } from '../../context/SettingsContext';
import { traceGlobe, type View } from './globe';
import { observeResize } from './observeResize';

/** One woven ring: strands that swing around a circle, each a little out of phase with the last. */
interface Ring {
  radius: number;
  depth: number;
  waves: number;
  swell: number;
}

interface Plate {
  rings: Ring[];
  view: View;
}

const MORPH_MS = 800;
const LINE_OPACITY = 0.5;
const STRANDS = 14;
const INKS = ['--color-accent-border', '--color-hairline-strong', '--color-accent-border'];

/** Every area has its own engraving in the upper right, and its own side of the globe in the lower left. */
const PLATES: Record<ActiveTab, Plate> = {
  home: {
    rings: [
      { radius: 0.3, depth: 0.1, waves: 6, swell: 12 },
      { radius: 0.62, depth: 0.12, waves: 12, swell: 6 },
      { radius: 0.93, depth: 0.07, waves: 24, swell: 8 },
    ],
    view: { yaw: 38, tilt: 24, roll: -16 },
  },
  blueprint: {
    rings: [
      { radius: 0.26, depth: 0.16, waves: 4, swell: 4 },
      { radius: 0.62, depth: 0.14, waves: 8, swell: 16 },
      { radius: 0.93, depth: 0.07, waves: 32, swell: 4 },
    ],
    view: { yaw: 84, tilt: 40, roll: 12 },
  },
  cysec: {
    rings: [
      { radius: 0.34, depth: 0.05, waves: 18, swell: 6 },
      { radius: 0.6, depth: 0.15, waves: 9, swell: 9 },
      { radius: 0.92, depth: 0.08, waves: 18, swell: 3 },
    ],
    view: { yaw: -10, tilt: 14, roll: 26 },
  },
  network: {
    rings: [
      { radius: 0.24, depth: 0.12, waves: 5, swell: 10 },
      { radius: 0.58, depth: 0.1, waves: 20, swell: 5 },
      { radius: 0.9, depth: 0.1, waves: 10, swell: 20 },
    ],
    view: { yaw: 30, tilt: -18, roll: -34 },
  },
};

/** The left half of a ring. The right half would be past the edge of the screen. */
function traceRing(path: Path2D, ring: Ring, x: number, y: number, size: number, steps: number) {
  for (let strand = 0; strand < STRANDS; strand += 1) {
    const phase = (strand / STRANDS) * Math.PI * 2;
    for (let step = 0; step <= steps; step += 1) {
      const angle = Math.PI * (0.5 + step / steps);
      const swing = ring.depth * (0.62 + 0.38 * Math.cos(ring.swell * angle)) * Math.sin(ring.waves * angle + phase);
      const distance = size * (ring.radius + swing);
      path[step === 0 ? 'moveTo' : 'lineTo'](x + Math.cos(angle) * distance, y + Math.sin(angle) * distance);
    }
  }
}

function drawPlate(canvas: HTMLCanvasElement, { rings, view }: Plate, isMoving: boolean) {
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

  const styles = getComputedStyle(canvas);
  context.globalAlpha = LINE_OPACITY;
  const size = Math.min(Math.max(width * 0.4, 250), 640);
  rings.forEach((ring, index) => {
    // One path for all strands, so crossings do not get darker than the lines.
    const strands = new Path2D();
    traceRing(strands, ring, width, height * 0.18, size, isMoving ? 160 : 360);
    context.strokeStyle = styles.getPropertyValue(INKS[index]);
    context.stroke(strands);
  });

  const radius = Math.min(Math.max(width * 0.29, 210), 560) * 0.85;
  const { parallels, lines, cities } = traceGlobe(view, 0, height, radius);
  // Each layer first clears what is under it. Stacked lines would be too strong behind text.
  const paint = (method: 'stroke' | 'fill', path: Path2D, token: string) => {
    context.globalCompositeOperation = 'destination-out';
    context.globalAlpha = 1;
    context.strokeStyle = context.fillStyle = 'black';
    context[method](path);
    context.globalCompositeOperation = 'source-over';
    context.globalAlpha = LINE_OPACITY;
    context.strokeStyle = context.fillStyle = styles.getPropertyValue(token);
    context[method](path);
  };
  paint('stroke', parallels, '--color-hairline-strong');
  paint('stroke', lines, '--color-accent-border');
  paint('fill', cities, '--color-accent-border');
}

/** Guilloche lines and a wireframe globe. Both change once when the area changes, then stand still. */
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
      const mix = (before: number, after: number) => before + (after - before) * eased;
      shownRef.current =
        progress === 1
          ? target
          : {
              rings: target.rings.map((ring, index) => ({
                radius: mix(from.rings[index].radius, ring.radius),
                depth: mix(from.rings[index].depth, ring.depth),
                waves: mix(from.rings[index].waves, ring.waves),
                swell: mix(from.rings[index].swell, ring.swell),
              })),
              view: {
                yaw: mix(from.view.yaw, target.view.yaw),
                tilt: mix(from.view.tilt, target.view.tilt),
                roll: mix(from.view.roll, target.view.roll),
              },
            };
      drawPlate(canvas, shownRef.current, progress < 1);
      if (progress < 1) frame = requestAnimationFrame(morph);
    };
    // One frame later, because the theme class on <html> changes after this effect.
    let frame = requestAnimationFrame(morph);

    const stopObserving = observeResize(canvas, () => drawPlate(canvas, shownRef.current, false));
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
