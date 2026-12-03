// Car physics: arcade top-down driving with steering, grip and drift.
// Each car keeps position, heading, velocity, lap progress and timing.

import { CAR, TRACK_WIDTH } from './config.js';

export function createCar(x, y, angle, color, isPlayer) {
  return {
    x,
    y,
    angle,
    vx: 0,
    vy: 0,
    speed: 0,
    steer: 0,
    color,
    isPlayer,
    lap: 1,
    progressIndex: 0,
    lapStartTime: 0,
    lastLapTime: 0,
    bestLapTime: 0,
    totalTime: 0,
    finished: false,
    finishTime: 0,
    driftAmount: 0,
    offTrack: false,
  };
}

export function speedKmh(car) {
  return Math.round(Math.abs(car.speed) * 0.32);
}

export function updateCarPhysics(car, input, dt, track) {
  const { accel, brake, steer, drift } = input;
  const forwardX = Math.cos(car.angle);
  const forwardY = Math.sin(car.angle);
  const rightX = Math.cos(car.angle + Math.PI / 2);
  const rightY = Math.sin(car.angle + Math.PI / 2);

  let forwardSpeed = car.vx * forwardX + car.vy * forwardY;
  let lateralSpeed = car.vx * rightX + car.vy * rightY;

  const onTrack = !car.offTrack;
  const maxSpeed = onTrack ? CAR.maxSpeed : CAR.maxSpeed * CAR.offTrackFactor;

  if (accel) forwardSpeed += CAR.accel * dt;
  if (brake) forwardSpeed -= CAR.brake * dt;
  if (forwardSpeed > maxSpeed) forwardSpeed = maxSpeed;
  if (forwardSpeed < -CAR.reverseMax) forwardSpeed = -CAR.reverseMax;

  forwardSpeed -= forwardSpeed * CAR.drag * dt;

  const grip = drift ? CAR.driftGrip : CAR.grip;
  lateralSpeed -= lateralSpeed * grip * dt;

  const steerAuthority = Math.min(1, Math.abs(forwardSpeed) / 120 + 0.25);
  car.angle += steer * CAR.steerRate * steerAuthority * dt * (forwardSpeed < 0 ? -1 : 1);

  const newForwardX = Math.cos(car.angle);
  const newForwardY = Math.sin(car.angle);
  const newRightX = Math.cos(car.angle + Math.PI / 2);
  const newRightY = Math.sin(car.angle + Math.PI / 2);

  car.vx = newForwardX * forwardSpeed + newRightX * lateralSpeed;
  car.vy = newForwardY * forwardSpeed + newRightY * lateralSpeed;
  car.x += car.vx * dt;
  car.y += car.vy * dt;
  car.speed = forwardSpeed;
  car.driftAmount = drift && Math.abs(lateralSpeed) > 40 ? Math.min(1, Math.abs(lateralSpeed) / 180) : 0;

  const probe = track.distanceToCentre(car.x, car.y, car.progressIndex);
  car.progressIndex = probe.index;
  car.offTrack = probe.distance > TRACK_WIDTH / 2;
  return probe;
}

export function updateLapProgress(car, track, raceTime, totalLaps) {
  if (car.finished) return false;
  const previousIndex = car._lastIndex ?? car.progressIndex;
  car._lastIndex = car.progressIndex;
  const wrapped = previousIndex > track.count - 20 && car.progressIndex < 20;
  if (wrapped) {
    const lapTime = raceTime - car.lapStartTime;
    if (car.lapStartTime > 0 && lapTime > 5) {
      car.lastLapTime = lapTime;
      if (car.bestLapTime === 0 || lapTime < car.bestLapTime) car.bestLapTime = lapTime;
    }
    car.lap += 1;
    car.lapStartTime = raceTime;
    if (car.lap > totalLaps) {
      car.finished = true;
      car.finishTime = raceTime;
      car.totalTime = raceTime;
      return true;
    }
  }
  return false;
}
