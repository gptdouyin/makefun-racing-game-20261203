// Canvas rendering: grass, track, curbs, start/finish line, cars with
// drift smoke, and the HUD. Top-down view of the whole circuit so the
// track shape reads at a glance in screenshots.

import { CAR, FIELD, FONT, PALETTE, TRACK_WIDTH } from './config.js';
import { drawHud, drawMinimap, drawPanel, finishLines } from './ui.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_COUNTDOWN = 'countdown';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

function drawGrass(context) {
  context.fillStyle = PALETTE.grass;
  context.fillRect(0, 0, FIELD.width, FIELD.height);
  context.fillStyle = PALETTE.grassDark;
  for (let x = 0; x < FIELD.width; x += 80) {
    for (let y = 0; y < FIELD.height; y += 80) {
      if ((x / 80 + y / 80) % 2 === 0) context.fillRect(x, y, 80, 80);
    }
  }
}

function drawTrack(context, track) {
  const centre = track.centre;
  const count = track.count;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.strokeStyle = PALETTE.curbRed;
  context.lineWidth = TRACK_WIDTH + 20;
  context.beginPath();
  for (let i = 0; i <= count; i += 1) {
    const p = centre[i % count];
    if (i === 0) context.moveTo(p.x, p.y);
    else context.lineTo(p.x, p.y);
  }
  context.stroke();
  context.strokeStyle = PALETTE.curbWhite;
  context.lineWidth = TRACK_WIDTH + 20;
  context.setLineDash([18, 18]);
  context.beginPath();
  for (let i = 0; i <= count; i += 1) {
    const p = centre[i % count];
    if (i === 0) context.moveTo(p.x, p.y);
    else context.lineTo(p.x, p.y);
  }
  context.stroke();
  context.setLineDash([]);
  context.strokeStyle = PALETTE.track;
  context.lineWidth = TRACK_WIDTH;
  context.beginPath();
  for (let i = 0; i <= count; i += 1) {
    const p = centre[i % count];
    if (i === 0) context.moveTo(p.x, p.y);
    else context.lineTo(p.x, p.y);
  }
  context.stroke();
  context.strokeStyle = PALETTE.trackEdge;
  context.lineWidth = 3;
  context.beginPath();
  for (let i = 0; i <= count; i += 1) {
    const p = centre[i % count];
    if (i === 0) context.moveTo(p.x, p.y);
    else context.lineTo(p.x, p.y);
  }
  context.stroke();
  context.strokeStyle = PALETTE.muted;
  context.lineWidth = 2;
  context.setLineDash([14, 18]);
  context.beginPath();
  for (let i = 0; i <= count; i += 1) {
    const p = centre[i % count];
    if (i === 0) context.moveTo(p.x, p.y);
    else context.lineTo(p.x, p.y);
  }
  context.stroke();
  context.setLineDash([]);
}

function drawFinishLine(context, track) {
  const index = 0;
  const p = track.pointAt(index);
  const heading = track.headingAt(index);
  const nx = Math.cos(heading + Math.PI / 2);
  const ny = Math.sin(heading + Math.PI / 2);
  const squares = 8;
  const squareSize = TRACK_WIDTH / squares;
  for (let s = 0; s < squares; s += 1) {
    const offset = -TRACK_WIDTH / 2 + s * squareSize;
    const x = p.x + nx * offset;
    const y = p.y + ny * offset;
    context.fillStyle = (s % 2 === 0) ? PALETTE.finishBlack : PALETTE.finishWhite;
    context.save();
    context.translate(x, y);
    context.rotate(heading);
    context.fillRect(-6, -squareSize / 2, 12, squareSize);
    context.restore();
  }
  context.fillStyle = PALETTE.text;
  context.font = `bold 14px ${FONT}`;
  context.textAlign = 'center';
  context.save();
  context.translate(p.x + nx * (TRACK_WIDTH / 2 + 18), p.y + ny * (TRACK_WIDTH / 2 + 18));
  context.rotate(heading);
  context.fillText('START / FINISH', 0, 0);
  context.restore();
}

function drawCar(context, car) {
  context.save();
  context.translate(car.x, car.y);
  context.rotate(car.angle);
  if (car.driftAmount > 0) {
    context.fillStyle = `rgba(200,200,200,${0.25 + car.driftAmount * 0.35})`;
    context.beginPath();
    context.arc(-CAR.length / 2, CAR.width / 2 + 4, 7 + car.driftAmount * 6, 0, Math.PI * 2);
    context.arc(-CAR.length / 2, -CAR.width / 2 - 4, 7 + car.driftAmount * 6, 0, Math.PI * 2);
    context.fill();
  }
  context.fillStyle = car.color;
  context.fillRect(-CAR.length / 2, -CAR.width / 2, CAR.length, CAR.width);
  context.fillStyle = '#111111';
  context.fillRect(-CAR.length / 2, -CAR.width / 2, 8, CAR.width);
  context.fillRect(CAR.length / 2 - 8, -CAR.width / 2, 8, CAR.width);
  context.fillStyle = '#90caf9';
  context.fillRect(2, -CAR.width / 2 + 3, 10, CAR.width - 6);
  context.fillStyle = '#111111';
  context.fillRect(-CAR.length / 2 - 4, -CAR.width / 2 - 2, 5, CAR.width + 4);
  context.strokeStyle = '#000000';
  context.lineWidth = 1.5;
  context.strokeRect(-CAR.length / 2, -CAR.width / 2, CAR.length, CAR.width);
  context.restore();
  if (car.isPlayer) {
    context.strokeStyle = PALETTE.accent;
    context.lineWidth = 2;
    context.beginPath();
    context.arc(car.x, car.y, CAR.length / 2 + 8, 0, Math.PI * 2);
    context.stroke();
  }
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  function drawScene(race) {
    drawGrass(context);
    if (race && race.track) {
      drawTrack(context, race.track);
      drawFinishLine(context, race.track);
      for (const car of race.cars) drawCar(context, car);
    }
  }

  function draw(race, screen, countdownValue) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawScene(race);
    if (screen === SCREEN_TITLE) {
      drawPanel(context, 'NEON CIRCUIT GP', [
        '3 laps. 4 cars. One kidney-shaped circuit.',
        'Arrows / WASD: drive. Space: drift. P: pause. R: restart.',
        'Brake for corners — off track is slow.',
      ], 'Press Space or click to race');
      return;
    }
    if (race) {
      drawHud(context, race);
      drawMinimap(context, race);
    }
    if (screen === SCREEN_COUNTDOWN) {
      context.fillStyle = PALETTE.accent;
      context.font = `bold 120px ${FONT}`;
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText(String(Math.ceil(countdownValue)), FIELD.width / 2, FIELD.height / 2);
      context.font = `bold 24px ${FONT}`;
      context.fillText('GET READY', FIELD.width / 2, FIELD.height / 2 + 80);
    } else if (screen === SCREEN_PAUSED) {
      drawPanel(context, 'PAUSED', ['The race will wait for you.'], 'Press P to resume');
    } else if (screen === SCREEN_OVER && race) {
      const lines = finishLines(race);
      drawPanel(context, 'RACE COMPLETE', lines, 'Press Space or R to race again');
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw };
}
