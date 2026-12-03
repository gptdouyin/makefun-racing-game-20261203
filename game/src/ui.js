// HUD and panel drawing: lap counter, speed readout, position, timer,
// minimap and the title/finish panels. Kept in corners so the road
// stays visible.

import { FIELD, FONT, PALETTE, TOTAL_LAPS } from './config.js';
import { formatTime, playerPosition } from './race.js';
import { speedKmh } from './car.js';

export function drawHud(context, race) {
  const player = race.player;
  const position = playerPosition(race);
  const lapShown = Math.min(player.lap, TOTAL_LAPS);
  context.textBaseline = 'top';
  context.font = `bold 22px ${FONT}`;
  context.fillStyle = 'rgba(13,17,23,0.72)';
  context.fillRect(16, 14, 230, 108);
  context.fillStyle = PALETTE.text;
  context.textAlign = 'left';
  context.fillText(`LAP ${lapShown} / ${TOTAL_LAPS}`, 28, 22);
  context.fillText(`POS ${position} / 4`, 28, 50);
  context.fillText(`TIME ${formatTime(race.raceTime)}`, 28, 78);
  if (player.bestLapTime > 0) {
    context.font = `16px ${FONT}`;
    context.fillStyle = PALETTE.muted;
    context.fillText(`BEST ${formatTime(player.bestLapTime)}`, 28, 104);
  }

  const kmh = speedKmh(player);
  context.fillStyle = 'rgba(13,17,23,0.72)';
  context.fillRect(FIELD.width - 190, 14, 174, 84);
  context.textAlign = 'right';
  context.font = `bold 44px ${FONT}`;
  context.fillStyle = PALETTE.accent;
  context.fillText(String(kmh), FIELD.width - 62, 20);
  context.font = `16px ${FONT}`;
  context.fillStyle = PALETTE.text;
  context.fillText('km/h', FIELD.width - 28, 62);
  if (player.offTrack) {
    context.font = `bold 16px ${FONT}`;
    context.fillStyle = '#ff7043';
    context.fillText('OFF TRACK', FIELD.width - 28, 84);
  }
}

export function drawMinimap(context, race) {
  const track = race.track;
  const scale = 0.11;
  const ox = FIELD.width - 170;
  const oy = FIELD.height - 110;
  context.fillStyle = 'rgba(13,17,23,0.6)';
  context.fillRect(ox - 8, oy - 8, 160, 100);
  context.strokeStyle = PALETTE.muted;
  context.lineWidth = 2;
  context.beginPath();
  for (let i = 0; i < track.count; i += 4) {
    const p = track.centre[i];
    const x = ox + p.x * scale;
    const y = oy + p.y * scale;
    if (i === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  }
  context.closePath();
  context.stroke();
  for (const car of race.cars) {
    context.fillStyle = car.color;
    context.beginPath();
    context.arc(ox + car.x * scale, oy + car.y * scale, car.isPlayer ? 4 : 3, 0, Math.PI * 2);
    context.fill();
  }
}

export function drawPanel(context, title, lines, prompt) {
  const width = 620;
  const height = 120 + lines.length * 30 + 60;
  const x = (FIELD.width - width) / 2;
  const y = (FIELD.height - height) / 2;
  context.fillStyle = 'rgba(22,27,34,0.94)';
  context.fillRect(x, y, width, height);
  context.strokeStyle = PALETTE.accent;
  context.lineWidth = 3;
  context.strokeRect(x, y, width, height);
  context.textAlign = 'center';
  context.textBaseline = 'alphabetic';
  context.fillStyle = PALETTE.text;
  context.font = `bold 46px ${FONT}`;
  context.fillText(title, FIELD.width / 2, y + 64);
  context.font = `20px ${FONT}`;
  context.fillStyle = PALETTE.muted;
  for (let i = 0; i < lines.length; i += 1) {
    context.fillText(lines[i], FIELD.width / 2, y + 116 + i * 30);
  }
  if (prompt) {
    context.font = `bold 22px ${FONT}`;
    context.fillStyle = PALETTE.accent;
    context.fillText(prompt, FIELD.width / 2, y + height - 28);
  }
}

export function finishLines(race) {
  const sorted = [...race.cars].sort((a, b) => (a.finishTime || 9999) - (b.finishTime || 9999));
  return sorted.map((car, i) => {
    const name = car.isPlayer ? 'YOU' : `RIVAL ${i + 1}`;
    const t = car.finished ? formatTime(car.finishTime) : 'DNF';
    return `${i + 1}. ${name}  ${t}`;
  });
}
