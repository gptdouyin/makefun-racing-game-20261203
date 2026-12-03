// Boot and the main loop: countdown, race, pause, finish and restart.
// Fixed 1/60 s steps with an accumulator; ?shot= stages a scene for
// screenshots and sets window.__shotReady when painted.

import { STEP } from './config.js';
import { createTrack } from './track.js';
import { createRace, resetRace, stepRace } from './race.js';
import { createInput, ACTION_CONFIRM, ACTION_PAUSE, ACTION_RESTART } from './input.js';
import { createRenderer, SCREEN_COUNTDOWN, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const track = createTrack();
const race = createRace(track);
const renderer = createRenderer(canvas);

function announce(message) {
  if (status) status.textContent = message;
}

function runShot(name) {
  const scene = stageShot(name, race);
  let painted = 0;
  function paint() {
    renderer.draw(race, scene.screen, scene.countdown);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let accumulator = 0;
  let last = performance.now();
  let countdownTimer = 0;

  function startCountdown() {
    resetRace(race);
    race.countdown = 3;
    countdownTimer = 0;
    screen = SCREEN_COUNTDOWN;
    announce('Get ready. 3 laps. Brake for corners.');
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_RESTART) {
      startCountdown();
      return;
    }
    if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
      return;
    }
    if (actions & (ACTION_PAUSE | ACTION_CONFIRM) && screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      announce('Racing.');
      return;
    }
    if (actions & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_OVER)) {
      startCountdown();
    }
  }

  function stepCountdown(dt) {
    countdownTimer += dt;
    if (countdownTimer >= 0.7) {
      countdownTimer = 0;
      race.countdown -= 1;
      if (race.countdown <= 0) {
        race.started = true;
        race.raceTime = 0;
        race.player.lapStartTime = 0;
        screen = SCREEN_PLAY;
        announce('GO! Lap 1.');
      }
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (screen === SCREEN_COUNTDOWN) {
      stepCountdown(dt);
    } else if (screen === SCREEN_PLAY) {
      accumulator += dt;
      while (accumulator >= STEP) {
        stepRace(race, input.driveInput(), STEP);
        accumulator -= STEP;
        if (race.finished) {
          screen = SCREEN_OVER;
          announce('Race complete.');
          break;
        }
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(race, screen, race.countdown);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('Neon Circuit GP. Press Space or click to race.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
