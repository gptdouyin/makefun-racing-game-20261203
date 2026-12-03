// Screenshot staging behind ?shot=start|play|end. Each scene drives the
// real race logic forward with a simple autopilot so the frame is what
// a short race really looks like, and the same run gives the same frame.

import { STEP } from './config.js';
import { createRace, resetRace, stepRace } from './race.js';
import { SCREEN_COUNTDOWN, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

function autopilotInput(car, track) {
  const lookIndex = car.progressIndex + 12;
  const target = track.pointAt(lookIndex);
  const desired = Math.atan2(target.y - car.y, target.x - car.x);
  let diff = desired - car.angle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  const steer = Math.max(-1, Math.min(1, diff * 2.2));
  const curve = track.curvatureAhead(car.progressIndex, 18);
  const targetSpeed = Math.max(210, 430 - curve * 420);
  return { accel: car.speed < targetSpeed, brake: car.speed > targetSpeed + 40, steer, drift: curve > 0.35 && car.speed > 260 };
}

export function stageShot(name, race) {
  resetRace(race);
  race.started = true;
  race.raceTime = 0;
  race.player.lapStartTime = 0;
  if (name !== 'play' && name !== 'end') {
    for (let i = 0; i < 60; i += 1) {
      stepRace(race, { accel: false, brake: false, steer: 0, drift: false }, STEP);
    }
    return { screen: SCREEN_TITLE, countdown: 3 };
  }
  const seconds = name === 'end' ? 240 : 22;
  const steps = Math.floor(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    const input = autopilotInput(race.player, race.track);
    stepRace(race, input, STEP);
    if (race.finished) break;
  }
  if (name === 'end') {
    race.finished = true;
    return { screen: SCREEN_OVER, countdown: 0 };
  }
  if (race.raceTime < 1) return { screen: SCREEN_COUNTDOWN, countdown: 3 };
  return { screen: SCREEN_PLAY, countdown: 0 };
}
