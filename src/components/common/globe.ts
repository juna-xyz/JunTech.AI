/** The side of the globe that faces the visitor, in degrees. */
export interface View {
  yaw: number;
  tilt: number;
  roll: number;
}

type Vector = readonly [x: number, y: number, z: number];

const GRID_DEGREES = 10;
const STEP_DEGREES = 2.5;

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

/** The near side of a wireframe globe, as one path per color. */
export function traceGlobe(view: View, centerX: number, centerY: number, radius: number) {
  const project = createProjection(view, centerX, centerY, radius);
  const parallels = new Path2D();
  const lines = new Path2D();
  const cities = new Path2D();
  traceLines(parallels, PARALLELS, project);
  traceLines(lines, [...MERIDIANS, ...LINKS], project);
  lines.moveTo(centerX + radius, centerY);
  lines.arc(centerX, centerY, radius, 0, Math.PI * 2);
  for (const city of CITIES) {
    const { x, y, depth } = project(city);
    if (depth < 0) continue;
    cities.moveTo(x, y);
    cities.arc(x, y, 2.5, 0, Math.PI * 2);
  }
  return { parallels, lines, cities };
}
