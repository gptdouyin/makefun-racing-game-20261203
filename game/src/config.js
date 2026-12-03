// Neon Circuit GP — tuning numbers, colours and shared constants.
// The playfield is a fixed 1280x720 logical area; the renderer scales it.

export const FIELD = { width: 1280, height: 720 };
export const STEP = 1 / 60;
export const TOTAL_LAPS = 3;
export const TRACK_WIDTH = 96;
export const BEST_KEY = 'neon-circuit-gp.best';

export const CAR = {
  length: 44,
  width: 22,
  maxSpeed: 620,
  accel: 340,
  brake: 520,
  reverseMax: 140,
  steerRate: 3.2,
  grip: 8.5,
  driftGrip: 2.2,
  drag: 0.35,
  offTrackFactor: 0.42,
};

export const AI = {
  lookahead: 90,
  baseSpeed: 430,
  cornerSpeed: 210,
  rubberBand: 0.12,
};

export const PALETTE = {
  backdrop: '#0d1117',
  grass: '#1f6b3a',
  grassDark: '#17532c',
  track: '#2b2f36',
  trackEdge: '#f5f5f5',
  curbRed: '#d32f2f',
  curbWhite: '#f5f5f5',
  finishBlack: '#111111',
  finishWhite: '#f5f5f5',
  player: '#e53935',
  rival1: '#1e88e5',
  rival2: '#fdd835',
  rival3: '#43a047',
  panel: '#161b22',
  text: '#f0f3f6',
  muted: '#9aa4b2',
  accent: '#ffb300',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
