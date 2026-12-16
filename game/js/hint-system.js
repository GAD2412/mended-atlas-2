// Hints narrow down: stage 1 lights the quarter of the plate, stage 2 a ring
// around the crack (offset so it never sits dead centre on the answer).
import { PLATE_W, PLATE_H } from './plate-catalog.js';
import { seededRandom } from './run-modes.js';

export const HINT_SECONDS = 3;

export function hintRegion(hint) {
  const [cx, cy, rx, ry] = hint.diff.at;
  if (hint.stage === 1) {
    const qx = cx < PLATE_W / 2 ? 0 : PLATE_W / 2;
    const qy = cy < PLATE_H / 2 ? 0 : PLATE_H / 2;
    return { kind: 'quarter', x: qx, y: qy, w: PLATE_W / 2, h: PLATE_H / 2 };
  }
  const rand = seededRandom(Math.round(cx * 31 + cy));
  const r = Math.max(rx, ry) * 2.2 + 40;
  const off = r * 0.35;
  const a = rand() * Math.PI * 2;
  return { kind: 'ring', x: cx + Math.cos(a) * off, y: cy + Math.sin(a) * off, r };
}

export function drawHint(ctx, hint, age) {
  if (age > HINT_SECONDS) return false;
  const region = hintRegion(hint);
  const pulse = 0.5 + 0.5 * Math.sin(age * 7);
  const fade = Math.min(1, (HINT_SECONDS - age) * 2);
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.setLineDash([18, 12]);
  ctx.lineDashOffset = -age * 60;
  ctx.lineWidth = 7;
  ctx.strokeStyle = `rgba(120, 220, 255, ${0.6 + 0.4 * pulse})`;
  ctx.fillStyle = `rgba(120, 220, 255, ${0.08 + 0.08 * pulse})`;
  ctx.beginPath();
  if (region.kind === 'quarter') ctx.rect(region.x + 6, region.y + 6, region.w - 12, region.h - 12);
  else ctx.arc(region.x, region.y, region.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  return true;
}
