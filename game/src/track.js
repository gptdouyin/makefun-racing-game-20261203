// Track geometry: a closed centreline spline, distance queries and the
// start/finish line. The circuit is a kidney-shaped loop with an S-curve
// at the top so braking for corners matters.

const CONTROL_POINTS = [
  { x: 640, y: 618 },
  { x: 880, y: 622 },
  { x: 1060, y: 540 },
  { x: 1100, y: 380 },
  { x: 1000, y: 240 },
  { x: 840, y: 150 },
  { x: 640, y: 168 },
  { x: 460, y: 150 },
  { x: 300, y: 240 },
  { x: 190, y: 380 },
  { x: 220, y: 540 },
  { x: 380, y: 622 },
];

function catmullRomPoint(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  return {
    x: 0.5 * ((2 * p1.x) + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
    y: 0.5 * ((2 * p1.y) + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
  };
}

export function buildCentreline() {
  const points = [];
  const n = CONTROL_POINTS.length;
  const samplesPerSegment = 24;
  for (let i = 0; i < n; i += 1) {
    const p0 = CONTROL_POINTS[(i - 1 + n) % n];
    const p1 = CONTROL_POINTS[i];
    const p2 = CONTROL_POINTS[(i + 1) % n];
    const p3 = CONTROL_POINTS[(i + 2) % n];
    for (let s = 0; s < samplesPerSegment; s += 1) {
      points.push(catmullRomPoint(p0, p1, p2, p3, s / samplesPerSegment));
    }
  }
  return points;
}

export function createTrack() {
  const centre = buildCentreline();
  const count = centre.length;
  const cumulative = [0];
  for (let i = 1; i < count; i += 1) {
    const a = centre[i - 1];
    const b = centre[i];
    cumulative.push(cumulative[i - 1] + Math.hypot(b.x - a.x, b.y - a.y));
  }
  const totalLength = cumulative[count - 1] + Math.hypot(centre[0].x - centre[count - 1].x, centre[0].y - centre[count - 1].y);

  function nearestIndex(x, y, hint) {
    let best = hint ?? 0;
    let bestDist = Infinity;
    const windowSize = 60;
    for (let k = -windowSize; k <= windowSize; k += 1) {
      const i = ((best + k) % count + count) % count;
      const p = centre[i];
      const d = (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    }
    return best;
  }

  function distanceToCentre(x, y, hint) {
    const i = nearestIndex(x, y, hint);
    const p = centre[i];
    return { index: i, distance: Math.hypot(p.x - x, p.y - y) };
  }

  function pointAt(index) {
    return centre[((index % count) + count) % count];
  }

  function headingAt(index) {
    const a = pointAt(index);
    const b = pointAt(index + 1);
    return Math.atan2(b.y - a.y, b.x - a.x);
  }

  function curvatureAhead(index, ahead) {
    const a = headingAt(index);
    const b = headingAt(index + ahead);
    let diff = b - a;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    return Math.abs(diff);
  }

  return { centre, count, cumulative, totalLength, nearestIndex, distanceToCentre, pointAt, headingAt, curvatureAhead };
}
