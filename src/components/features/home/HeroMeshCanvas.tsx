import React, { useEffect, useRef, useSyncExternalStore } from 'react';
import { useSettings } from '../../../context/SettingsContext';
import { observeResize } from '../../common/observeResize';

/** The resting nodes in `.hero-nodes` use the same spacing. */
const SPACING = 40;
const RADIUS = 240;
const BULGE = 22;
// Faint enough to read text over it, and to stay behind the engraving.
const LINE_OPACITY = 0.4;
const FRAME_MS = 1000 / 60;
const MESH_MEDIA =
  '(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)';

const subscribeToMedia = (onChange: () => void) => {
  const query = window.matchMedia(MESH_MEDIA);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
};

/** Decorative wireframe that appears around the cursor. Never mounts on touch or with reduced motion. */
export const HeroMeshCanvas: React.FC = () => {
  const { reducedMotion } = useSettings();
  const isSupported = useSyncExternalStore(
    subscribeToMedia,
    () => window.matchMedia(MESH_MEDIA).matches
  );
  return isSupported && !reducedMotion ? <MeshCanvas /> : null;
};

const MeshCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const area = canvas?.parentElement;
    const context = canvas?.getContext('2d');
    if (!canvas || !area || !context) return;

    const pointer = { x: 0, y: 0, inside: false };
    const lens = { x: 0, y: 0, vx: 0, vy: 0, strength: 0 };
    let lineColor = '';
    let nodeColor = '';
    let frame = 0;
    let lastTime = 0;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio, 2);
      canvas.width = Math.round(canvas.clientWidth * ratio);
      canvas.height = Math.round(canvas.clientHeight * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const project = (column: number, row: number) => {
      const x = column * SPACING;
      const y = row * SPACING;
      const dx = x - lens.x;
      const dy = y - lens.y;
      const distance = Math.hypot(dx, dy);
      const reach = Math.max(0, 1 - distance / RADIUS);
      const visibility = reach * reach * (3 - 2 * reach);
      const bulge = (Math.sin(Math.PI * reach) * BULGE * lens.strength) / (distance || 1);
      // The mesh trails toward the pointer while the lens catches up, which reads as elastic.
      const drag = visibility * 0.3;
      return {
        x: x + dx * bulge + (pointer.x - lens.x) * drag,
        y: y + dy * bulge + (pointer.y - lens.y) * drag,
        alpha: visibility * lens.strength,
      };
    };

    const draw = () => {
      context.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
      const firstColumn = Math.floor((lens.x - RADIUS) / SPACING);
      const firstRow = Math.floor((lens.y - RADIUS) / SPACING);
      const count = Math.ceil((RADIUS * 2) / SPACING) + 1;
      const grid = Array.from({ length: count + 1 }, (_, row) =>
        Array.from({ length: count + 1 }, (_, column) => project(firstColumn + column, firstRow + row))
      );

      context.lineWidth = 1;
      grid.forEach((nodes, row) =>
        nodes.forEach((node, column) => {
          for (const next of [nodes[column + 1], grid[row + 1]?.[column]]) {
            const alpha = next ? (node.alpha + next.alpha) / 2 : 0;
            if (alpha < 0.02) continue;
            context.globalAlpha = alpha * LINE_OPACITY;
            context.strokeStyle = lineColor;
            context.beginPath();
            context.moveTo(node.x, node.y);
            context.lineTo(next.x, next.y);
            context.stroke();
          }
          if (node.alpha < 0.05) return;
          context.globalAlpha = node.alpha * 0.8;
          context.fillStyle = nodeColor;
          context.beginPath();
          context.arc(node.x, node.y, 1 + node.alpha, 0, Math.PI * 2);
          context.fill();
        })
      );
    };

    const tick = (time: number) => {
      // Scaled by real time so 120Hz screens do not run the spring twice as fast.
      const step = Math.min((time - lastTime) / FRAME_MS, 2);
      lastTime = time;
      const damping = 0.74 ** step;
      lens.vx = (lens.vx + (pointer.x - lens.x) * 0.09 * step) * damping;
      lens.vy = (lens.vy + (pointer.y - lens.y) * 0.09 * step) * damping;
      lens.x += lens.vx * step;
      lens.y += lens.vy * step;
      const target = pointer.inside ? 1 : 0;
      lens.strength += (target - lens.strength) * Math.min(0.12 * step, 1);
      draw();

      const isSettled =
        Math.abs(target - lens.strength) < 0.01 &&
        Math.hypot(lens.vx, lens.vy) < 0.05 &&
        Math.hypot(pointer.x - lens.x, pointer.y - lens.y) < 0.5;
      frame = isSettled ? 0 : requestAnimationFrame(tick);
      if (isSettled && !pointer.inside) {
        context.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
      }
    };

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    const wake = () => {
      if (frame) return;
      // Read on every wake, so the mesh follows a theme switch.
      const styles = getComputedStyle(canvas);
      lineColor = styles.getPropertyValue('--color-control-line');
      nodeColor = styles.getPropertyValue('--color-accent');
      lastTime = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const handleMove = (event: PointerEvent) => {
      const bounds = canvas.getBoundingClientRect();
      pointer.x = event.clientX - bounds.left;
      pointer.y = event.clientY - bounds.top;
      pointer.inside = true;
      if (lens.strength < 0.02) Object.assign(lens, { x: pointer.x, y: pointer.y, vx: 0, vy: 0 });
      wake();
    };
    const handleLeave = () => {
      pointer.inside = false;
      wake();
    };
    const handleVisibility = () => {
      if (document.hidden) stop();
    };

    resize();
    const stopObserving = observeResize(canvas, resize);
    area.addEventListener('pointermove', handleMove);
    area.addEventListener('pointerleave', handleLeave);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      stop();
      stopObserving();
      area.removeEventListener('pointermove', handleMove);
      area.removeEventListener('pointerleave', handleLeave);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  return (
    <canvas ref={canvasRef} aria-hidden="true" className="backdrop pointer-events-none absolute inset-0 h-full w-full" />
  );
};
