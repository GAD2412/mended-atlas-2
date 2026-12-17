// Feedback drawn over the plates: numbered mend rings, gold kintsugi seams,
// miss marks and the flash when the fracture spreads.
import { seededRandom } from './run-modes.js';

const GOLD = '#f6c453';
const INK = 'rgba(20, 12, 4, 0.85)';
const seamCache = new Map();

function hashId(id) {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  return h >>> 0;
}

// A jagged gold seam crossing the mended ellipse, with a couple of branches.
export function seamFor(diff) {
  if (seamCache.has(diff.id)) return seamCache.get(diff.id);
  const [cx, cy, rx, ry] = diff.at;
  const rand = seededRandom(hashId(diff.id));
  const angle = rand() * Math.PI;
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  const main = [];
  const steps = 9;
  for (let i = 0; i <= steps; i++) {
    const t = -0.85 + (1.7 * i) / steps;
    const wob = (rand() - 0.5) * 0.35;
    main.push([cx + (t * dx - wob * dy) * rx, cy + (t * dy + wob * dx) * ry]);
  }
  const branches = [3, 6].map((k) => {
    const [bx, by] = main[k];
    const ba = angle + (rand() > 0.5 ? 1 : -1) * (0.7 + rand() * 0.5);
    return [[bx, by], [bx + Math.cos(ba) * rx * 0.35, by + Math.sin(ba) * ry * 0.35]];
  });
  const seam = { main, branches };
  seamCache.set(diff.id, seam);
  return seam;
}

function strokePath(ctx, pts, upto) {
  const n = Math.max(2, Math.ceil(pts.length * upto));
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < n && i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.stroke();
}

export function drawSeam(ctx, diff, progress) {
  const seam = seamFor(diff);
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(255, 200, 80, 0.9)';
  ctx.shadowBlur = 10;
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 6;
  strokePath(ctx, seam.main, progress);
  if (progress > 0.6) for (const b of seam.branches) strokePath(ctx, b, 1);
  ctx.restore();
}

// Numbered ring on both panels; progress 0..1 draws the circle in.
export function drawRing(ctx, diff, n, progress) {
  const [cx, cy, rx, ry] = diff.at;
  const pad = 10;
  ctx.save();
  ctx.lineWidth = 14;
  ctx.strokeStyle = INK;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx + pad, ry + pad, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
  ctx.stroke();
  ctx.lineWidth = 8;
  ctx.strokeStyle = GOLD;
  ctx.stroke();
  if (progress >= 1) {
    const bx = cx + (rx + pad) * 0.72;
    const by = cy - (ry + pad) * 0.72;
    ctx.fillStyle = GOLD;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(bx, by, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#2a1806';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(n), bx, by + 1);
  }
  ctx.restore();
}

export function drawMiss(ctx, x, y, age) {
  const life = 0.8;
  if (age > life) return false;
  const a = 1 - age / life;
  const s = 18 + age * 20;
  ctx.save();
  ctx.globalAlpha = a;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  const cross = () => {
    ctx.beginPath();
    ctx.moveTo(x - s, y - s); ctx.lineTo(x + s, y + s);
    ctx.moveTo(x + s, y - s); ctx.lineTo(x - s, y + s);
    ctx.stroke();
  };
  cross();
  ctx.strokeStyle = '#ff4b3e';
  ctx.lineWidth = 6;
  cross();
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillStyle = '#ff6a5c';
  ctx.textAlign = 'center';
  ctx.fillText('+4s', x, y - s - 12);
  ctx.restore();
  return true;
}

// Whole-panel flash and edge cracks when the fracture spreads. It never points at the new crack.
export function drawSpreadFlash(ctx, age, w, h) {
  const life = 1.4;
  if (age > life) return false;
  const a = 1 - age / life;
  ctx.save();
  ctx.fillStyle = `rgba(255, 235, 220, ${Math.max(0, 0.55 - age * 1.6)})`;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = `rgba(160, 20, 20, ${a})`;
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, w - 14, h - 14);
  ctx.strokeStyle = `rgba(40, 10, 10, ${a * 0.8})`;
  ctx.lineWidth = 4;
  const reach = Math.min(1, age * 2.2);
  const rand = seededRandom(7);
  for (let i = 0; i < 10; i++) {
    const edge = i % 4;
    let x = edge === 0 ? rand() * w : edge === 1 ? w : edge === 2 ? rand() * w : 0;
    let y = edge === 0 ? 0 : edge === 1 ? rand() * h : edge === 2 ? h : rand() * h;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let k = 0; k < 6 * reach; k++) {
      x += (w / 2 - x) * 0.08 + (rand() - 0.5) * 40;
      y += (h / 2 - y) * 0.08 + (rand() - 0.5) * 40;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
  return true;
}

function chip(ctx, text, x, y, font, fill, ink) {
  ctx.font = font;
  const w = ctx.measureText(text).width + 22;
  const h = parseInt(font.match(/(\d+)px/)[1], 10) + 12;
  ctx.fillStyle = fill;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - h / 2, w, h, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
}

// The kind of change, written on a small chip under a mended ring.
export function drawKindTag(ctx, diff) {
  const [cx, cy, , ry] = diff.at;
  const y = Math.min(cy + ry + 30, 800 - 22);
  ctx.save();
  chip(ctx, diff.cat.toUpperCase(), cx, y, 'bold 24px Georgia, serif', GOLD, '#2a1806');
  ctx.restore();
}

// The reward rising off a fresh find: kind, points and streak, gone after a couple of seconds.
export function drawFindPop(ctx, diff, points, streak, age) {
  const life = 2.6;
  if (age < 0 || age > life) return;
  const [cx, cy, , ry] = diff.at;
  const rise = Math.min(1, age / 0.4);
  const above = cy - ry - 34 - rise * 26;
  const y = above >= 110 ? above : Math.min(740, cy + ry + 80 + rise * 26);
  ctx.save();
  ctx.globalAlpha = age > life - 0.5 ? (life - age) / 0.5 : 1;
  const text = `${diff.cat.toUpperCase()} +${points}${streak > 1 ? `  ×${Math.min(streak, 5)}` : ''}`;
  ctx.font = 'bold 38px Georgia, serif';
  const half = ctx.measureText(text).width / 2 + 16;
  chip(ctx, text, Math.max(half, Math.min(1200 - half, cx)), y, 'bold 38px Georgia, serif', 'rgba(36, 22, 6, 0.92)', GOLD);
  ctx.restore();
}
