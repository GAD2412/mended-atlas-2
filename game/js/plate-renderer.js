// Draws the TRUE plate and the FRACTURED plate side by side every frame,
// with rings, seams, hints, misses, the spread flash and the twin lens on top.
import { PLATE_W, PLATE_H } from './plate-catalog.js';
import { buildFractureLayer, plateCanvasFrom, makeCanvas } from './fracture-ops.js';
import { drawRing, drawSeam, drawMiss, drawSpreadFlash, drawKindTag, drawFindPop } from './mend-effects.js';
import { drawHint } from './hint-system.js';
import { drawLens } from './twin-lens.js';

const MEND_SECONDS = 0.7;

export class PlateRenderer {
  constructor(trueCanvas, fracturedCanvas) {
    this.panels = [trueCanvas, fracturedCanvas];
    for (const c of this.panels) { c.width = PLATE_W; c.height = PLATE_H; }
    this.fracBuffer = makeCanvas(PLATE_W, PLATE_H);
    this.reset();
  }

  reset() {
    this.mendStart = new Map();
    this.misses = [];
    this.hint = null;
    this.spreadAt = -Infinity;
    this.cursor = null;
    this.lensOn = false;
  }

  // Build the true plate and one fracture layer per difference in the pool.
  load(plateSource, diffs, variantOf = null) {
    this.base = plateSource instanceof HTMLCanvasElement ? plateSource : plateCanvasFrom(plateSource, PLATE_W, PLATE_H);
    this.layers = new Map(diffs.map((d) => [d.id, buildFractureLayer(this.base, d, variantOf)]));
    this.reset();
  }

  markMend(id, now) { this.mendStart.set(id, now); }
  markMiss(x, y, now) { this.misses.push({ x, y, t: now }); }
  showHint(hint, now) { this.hint = { hint, t: now }; }
  markSpread(now) { this.spreadAt = now; }

  composeFractured(session, now) {
    const ctx = this.fracBuffer.getContext('2d');
    ctx.globalAlpha = 1;
    ctx.drawImage(this.base, 0, 0);
    for (const id of session.open) {
      const layer = this.layers.get(id);
      const t = this.mendStart.get(id);
      const alpha = t === undefined ? 1 : 1 - Math.min(1, (now - t) / MEND_SECONDS);
      if (alpha <= 0) continue;
      ctx.globalAlpha = alpha;
      ctx.drawImage(layer.canvas, layer.x, layer.y);
    }
    ctx.globalAlpha = 1;
  }

  render(session, now) {
    this.composeFractured(session, now);
    const sources = [this.base, this.fracBuffer];
    this.panels.forEach((canvas, side) => {
      const ctx = canvas.getContext('2d');
      ctx.drawImage(sources[side], 0, 0);
      for (const f of session.found) {
        const diff = session.byId.get(f.id);
        const t = now - (this.mendStart.get(f.id) ?? now);
        if (side === 1) drawSeam(ctx, diff, Math.min(1, Math.max(0, (t - 0.15) / MEND_SECONDS)));
        drawRing(ctx, diff, f.n, Math.min(1, t / 0.35));
        if (side === 1 && t > 0.35) drawKindTag(ctx, diff);
      }
      if (side === 1) {
        for (const f of session.found) {
          const t = now - (this.mendStart.get(f.id) ?? now);
          drawFindPop(ctx, session.byId.get(f.id), f.points, f.streak, t);
        }
      }
      if (this.hint && !drawHint(ctx, this.hint.hint, now - this.hint.t) && side === 1) this.hint = null;
      for (const m of this.misses) drawMiss(ctx, m.x, m.y, now - m.t);
      if (side === 1) drawSpreadFlash(ctx, now - this.spreadAt, PLATE_W, PLATE_H);
      if (this.cursor) this.drawCursor(ctx);
      if (this.lensOn && this.cursor) drawLens(ctx, sources[side], this.cursor.x, this.cursor.y);
    });
    this.misses = this.misses.filter((m) => now - m.t < 1);
  }

  drawCursor(ctx) {
    if (!this.cursor.keyboard) return;
    const { x, y } = this.cursor;
    ctx.save();
    ctx.strokeStyle = '#7fe3ff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.moveTo(x - 36, y); ctx.lineTo(x - 12, y);
    ctx.moveTo(x + 12, y); ctx.lineTo(x + 36, y);
    ctx.moveTo(x, y - 36); ctx.lineTo(x, y - 12);
    ctx.moveTo(x, y + 12); ctx.lineTo(x, y + 36);
    ctx.stroke();
    ctx.restore();
  }
}
