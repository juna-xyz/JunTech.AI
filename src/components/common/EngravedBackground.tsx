import React, { useEffect, useRef } from 'react';
import type { ActiveTab } from '../../types';
import { useSettings } from '../../context/SettingsContext';
import { observeResize } from './observeResize';

/** The side of the globe that faces the visitor, in degrees. */
interface View {
  yaw: number;
  tilt: number;
  roll: number;
}

type Vector = readonly [x: number, y: number, z: number];

const MORPH_MS = 800;
const LINE_OPACITY = 0.5;
const GRID_DEGREES = 10;
const STEP_DEGREES = 2.5;

/** One globe for the whole app. Every area looks at another side of it. */
const VIEWS: Record<ActiveTab, View> = {
  home: { yaw: -142, tilt: 24, roll: -16 },
  blueprint: { yaw: -96, tilt: 40, roll: 12 },
  cysec: { yaw: -190, tilt: 14, roll: 26 },
  network: { yaw: -150, tilt: -18, roll: -34 },
};

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
const range = (from: number, to: number, step: number) =>
  Array.from({ length: Math.round((to - from) / step) + 1 }, (_, index) => from + index * step);

/** A place on a globe with radius 1. */
function toVector(latitude: number, longitude: number): Vector {
  const [lat, lon] = [toRadians(latitude), toRadians(longitude)];
  return [Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)];
}

// Only every third meridian reaches the poles, as on a printed globe, so they do not clump there.
const MERIDIANS = range(-180, 180 - GRID_DEGREES, GRID_DEGREES).map((lon) => {
  const end = lon % (GRID_DEGREES * 3) === 0 ? 90 : 90 - GRID_DEGREES;
  return range(-end, end, STEP_DEGREES).map((lat) => toVector(lat, lon));
});
const PARALLELS = range(GRID_DEGREES - 90, 90 - GRID_DEGREES, GRID_DEGREES).map((lat) =>
  range(-180, 180, STEP_DEGREES).map((lon) => toVector(lat, lon))
);

const JAKARTA = toVector(-6.2, 106.8);
const TOKYO = toVector(35.7, 139.7);
const SYDNEY = toVector(-33.9, 151.2);
const MUMBAI = toVector(19.1, 72.9);
const NAIROBI = toVector(-1.3, 36.8);
const FRANKFURT = toVector(50.1, 8.7);
const NEW_YORK = toVector(40.7, -74);
const SAO_PAULO = toVector(-23.6, -46.6);
const CITIES = [JAKARTA, TOKYO, SYDNEY, MUMBAI, NAIROBI, FRANKFURT, NEW_YORK, SAO_PAULO];

/** The shortest way over the surface: a straight line between two cities, pushed out to the sphere. */
const LINKS = [
  [JAKARTA, TOKYO],
  [JAKARTA, SYDNEY],
  [JAKARTA, MUMBAI],
  [MUMBAI, NAIROBI],
  [MUMBAI, FRANKFURT],
  [FRANKFURT, NEW_YORK],
  [NEW_YORK, SAO_PAULO],
].map(([from, to]) =>
  range(0, 1, 0.05).map((progress): Vector => {
    const [x, y, z] = [0, 1, 2].map((axis) => from[axis] + (to[axis] - from[axis]) * progress);
    const length = Math.hypot(x, y, z);
    return [x / length, y / length, z / length];
  })
);

/** Turns the globe and flattens it as seen from far away. A negative depth is on the far side. */
function createProjection({ yaw, tilt, roll }: View, centerX: number, centerY: number, radius: number) {
  const [yawSin, tiltSin, rollSin] = [yaw, tilt, roll].map((angle) => Math.sin(toRadians(angle)));
  const [yawCos, tiltCos, rollCos] = [yaw, tilt, roll].map((angle) => Math.cos(toRadians(angle)));
  return ([x, y, z]: Vector) => {
    const turnedX = x * yawCos + z * yawSin;
    const turnedZ = z * yawCos - x * yawSin;
    const tiltedY = y * tiltCos - turnedZ * tiltSin;
    return {
      x: centerX + (turnedX * rollCos - tiltedY * rollSin) * radius,
      y: centerY - (turnedX * rollSin + tiltedY * rollCos) * radius,
      depth: y * tiltSin + turnedZ * tiltCos,
    };
  };
}

type Projection = ReturnType<typeof createProjection>;

/** Adds the part of each line that is on the near side. */
function traceLines(path: Path2D, lines: Vector[][], project: Projection) {
  for (const line of lines) {
    let isDrawing = false;
    for (const vector of line) {
      const { x, y, depth } = project(vector);
      if (depth >= 0) path[isDrawing ? 'lineTo' : 'moveTo'](x, y);
      isDrawing = depth >= 0;
    }
  }
}

function drawGlobes(canvas: HTMLCanvasElement, view: View) {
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

  const radius = Math.min(Math.max(width * 0.29, 210), 560);
  const parallels = new Path2D();
  const lines = new Path2D();
  const cities = new Path2D();
  const addGlobe = (globeView: View, centerX: number, centerY: number, size: number) => {
    const project = createProjection(globeView, centerX, centerY, size);
    traceLines(parallels, PARALLELS, project);
    traceLines(lines, [...MERIDIANS, ...LINKS], project);
    lines.moveTo(centerX + size, centerY);
    lines.arc(centerX, centerY, size, 0, Math.PI * 2);
    for (const city of CITIES) {
      const { x, y, depth } = project(city);
      if (depth < 0) continue;
      cities.moveTo(x, y);
      cities.arc(x, y, 2.5, 0, Math.PI * 2);
    }
  };
  addGlobe(view, width, height * 0.32, radius);
  // The lower corner shows the other half of the same globe.
  addGlobe({ ...view, yaw: view.yaw + 180 }, 0, height, radius * 0.85);

  const styles = getComputedStyle(canvas);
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

/** A thin wireframe globe. It turns to another side when the area changes, then stands still. */
export const EngravedBackground: React.FC<{ tab: ActiveTab }> = ({ tab }) => {
  const { theme, reducedMotion } = useSettings();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const shownRef = useRef(VIEWS[tab]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const from = shownRef.current;
    const target = VIEWS[tab];
    const start = performance.now();

    const morph = (time: number) => {
      const progress = reducedMotion || from === target ? 1 : Math.min(Math.max(time - start, 0) / MORPH_MS, 1);
      const eased = 1 - (1 - progress) ** 4;
      const mix = (key: keyof View) => from[key] + (target[key] - from[key]) * eased;
      shownRef.current = progress === 1 ? target : { yaw: mix('yaw'), tilt: mix('tilt'), roll: mix('roll') };
      drawGlobes(canvas, shownRef.current);
      if (progress < 1) frame = requestAnimationFrame(morph);
    };
    // One frame later, because the theme class on <html> changes after this effect.
    let frame = requestAnimationFrame(morph);

    const stopObserving = observeResize(canvas, () => drawGlobes(canvas, shownRef.current));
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
