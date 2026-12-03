// Race management: grid setup, AI drivers, positions and timing.
// AI cars follow the centreline, brake for corners and rubber-band
// gently so the field stays close for a whole race.

import { AI, TOTAL_LAPS } from './config.js';
import { createCar, updateCarPhysics, updateLapProgress } from './car.js';

export function createRace(track) {
  const startIndex = 0;
  const startPoint = track.pointAt(startIndex);
  const startHeading = track.headingAt(startIndex);
  const gridOffsets = [
    { lateral: -18, behind: 0 },
    { lateral: 18, behind: -55 },
    { lateral: -18, behind: -110 },
    { lateral: 18, behind: -165 },
  ];
  const colors = ['#e53935', '#1e88e5', '#fdd835', '#43a047'];
  const cars = [];
  for (let i = 0; i < 4; i += 1) {
    const offset = gridOffsets[i];
    const nx = Math.cos(startHeading + Math.PI / 2);
    const ny = Math.sin(startHeading + Math.PI / 2);
    const bx = Math.cos(startHeading);
    const by = Math.sin(startHeading);
    const x = startPoint.x + nx * offset.lateral + bx * offset.behind;
    const y = startPoint.y + ny * offset.lateral + by * offset.behind;
    const car = createCar(x, y, startHeading, colors[i], i === 0);
    car.progressIndex = startIndex;
    car._lastIndex = startIndex;
    cars.push(car);
  }
  return {
    track,
    cars,
    player: cars[0],
    raceTime: 0,
    countdown: 3,
    started: false,
    finished: false,
    playerFinishTime: 0,
  };
}

export function resetRace(race) {
  const fresh = createRace(race.track);
  race.cars = fresh.cars;
  race.player = fresh.player;
  race.raceTime = 0;
  race.countdown = 3;
  race.started = false;
  race.finished = false;
  race.playerFinishTime = 0;
}

function aiTargetSpeed(car, track, playerProgress) {
  const curve = track.curvatureAhead(car.progressIndex, 18);
  let target = AI.baseSpeed - curve * 420;
  if (target < AI.cornerSpeed) target = AI.cornerSpeed;
  const progressDiff = (car.progressIndex - playerProgress + track.count) % track.count;
  if (progressDiff > track.count / 2) target += AI.rubberBand * 120;
  else if (progressDiff < track.count / 2 && progressDiff > 30) target -= 30;
  return target;
}

export function aiInput(car, track, playerProgress) {
  const lookIndex = car.progressIndex + AI.lookahead / 8;
  const target = track.pointAt(Math.round(lookIndex));
  const desiredAngle = Math.atan2(target.y - car.y, target.x - car.x);
  let diff = desiredAngle - car.angle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  const steer = Math.max(-1, Math.min(1, diff * 2.2));
  const targetSpeed = aiTargetSpeed(car, track, playerProgress);
  const accel = car.speed < targetSpeed;
  const brake = car.speed > targetSpeed + 40;
  return { accel, brake, steer, drift: false };
}

export function stepRace(race, playerInput, dt) {
  if (!race.started) return;
  race.raceTime += dt;
  const playerProgress = race.player.progressIndex;
  for (const car of race.cars) {
    if (car.finished) {
      updateCarPhysics(car, { accel: false, brake: true, steer: 0, drift: false }, dt, race.track);
      continue;
    }
    const input = car.isPlayer ? playerInput : aiInput(car, race.track, playerProgress);
    updateCarPhysics(car, input, dt, race.track);
    updateLapProgress(car, race.track, race.raceTime, TOTAL_LAPS);
  }
  if (race.player.finished && !race.finished) {
    race.finished = true;
    race.playerFinishTime = race.player.finishTime;
  }
}

export function racePositions(race) {
  const sorted = [...race.cars].sort((a, b) => {
    if (a.finished && b.finished) return a.finishTime - b.finishTime;
    if (a.finished) return -1;
    if (b.finished) return 1;
    const aProg = (a.lap - 1) * race.track.count + a.progressIndex;
    const bProg = (b.lap - 1) * race.track.count + b.progressIndex;
    return bProg - aProg;
  });
  return sorted;
}

export function playerPosition(race) {
  return racePositions(race).indexOf(race.player) + 1;
}

export function formatTime(seconds) {
  if (!seconds || seconds <= 0) return '--:--.-';
  const m = Math.floor(seconds / 60);
  const s = seconds - m * 60;
  return `${m}:${s.toFixed(1).padStart(4, '0')}`;
}
