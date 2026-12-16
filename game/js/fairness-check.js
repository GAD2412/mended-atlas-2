// Puzzle fairness check, run with ?validate. For every authored difference it renders
// the fractured layer over the true plate and measures: how much changes inside the
// ellipse (must be visible), how much changes outside it (must be zero), whether any
// two ellipses of a plate overlap, and whether a click at the centre hits it on both panels.
import { PLATE_W, PLATE_H } from './plate-catalog.js';
import { buildFractureLayer, plateCanvasFrom, makeCanvas } from './fracture-ops.js';
import { locateDifference, ellipseDistance } from './hit-test.js';

const VISIBLE_DELTA = 60; // summed RGB change that counts as a visibly changed pixel
const MIN_CHANGED_SHARE = 0.12;

function measure(base, diff, variantOf) {
  const layer = buildFractureLayer(base, diff, variantOf);
  const out = makeCanvas(PLATE_W, PLATE_H);
  const ctx = out.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(base, 0, 0);
  ctx.drawImage(layer.canvas, layer.x, layer.y);
  const a = base.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, PLATE_W, PLATE_H).data;
  const b = ctx.getImageData(0, 0, PLATE_W, PLATE_H).data;
  let inside = 0;
  let changed = 0;
  let outside = 0;
  for (let y = 0; y < PLATE_H; y++) {
    for (let x = 0; x < PLATE_W; x++) {
      const i = (y * PLATE_W + x) * 4;
      const delta = Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
      if (ellipseDistance(x + 0.5, y + 0.5, diff.at) <= 1.0) {
        inside += 1;
        if (delta > VISIBLE_DELTA) changed += 1;
      } else if (delta > 0) {
        outside += 1;
      }
    }
  }
  return { share: changed / inside, outside };
}

function overlaps(d1, d2) {
  const [cx, cy, rx, ry] = d1.at;
  for (let k = 0; k < 64; k++) {
    const t = (k / 64) * Math.PI * 2;
    for (const s of [0.5, 1]) {
      if (ellipseDistance(cx + Math.cos(t) * rx * s, cy + Math.sin(t) * ry * s, d2.at) <= 1) return true;
    }
  }
  return false;
}

export async function runFairnessCheck(plates, loadPlateSource) {
  const rows = [];
  const gallery = [];
  let failures = 0;
  for (const plate of plates) {
    const src = await loadPlateSource(plate);
    const base = src instanceof HTMLCanvasElement ? src : plateCanvasFrom(src, PLATE_W, PLATE_H);
    for (const diff of plate.diffs) {
      const m = measure(base, diff, plate.variant);
      gallery.push(reviewCard(base, diff, plate.variant));
      const others = plate.diffs.filter((o) => o !== diff);
      const clash = others.filter((o) => overlaps(diff, o)).map((o) => o.id);
      const hit = locateDifference(diff.at[0], diff.at[1], plate.diffs)?.id === diff.id;
      const problems = [];
      if (m.share < MIN_CHANGED_SHARE) problems.push(`weak change ${(m.share * 100).toFixed(1)}%`);
      if (m.outside > 0) problems.push(`${m.outside} stray pixels`);
      if (clash.length) problems.push(`overlaps ${clash.join(',')}`);
      if (!hit) problems.push('centre click misses');
      if (problems.length) failures += 1;
      rows.push({ plate: plate.id, id: diff.id, share: Number(m.share.toFixed(3)), outside: m.outside, ok: !problems.length, problems });
    }
  }
  const report = { plates: plates.length, differences: rows.length, failures, rows };
  window.fairnessReport = report;
  document.body.innerHTML = `<pre style="color:#eee;font:13px monospace;padding:12px;white-space:pre-wrap">${
    `FAIRNESS CHECK: ${report.differences} differences on ${report.plates} plates, ${failures} failing\n\n`
    + rows.map((r) => `${r.ok ? 'ok  ' : 'FAIL'} ${r.id.padEnd(22)} changed ${(r.share * 100).toFixed(1).padStart(5)}%  stray ${r.outside}  ${r.problems.join('; ')}`).join('\n')
  }</pre><div id="gallery" style="display:flex;flex-wrap:wrap;gap:8px;padding:12px"></div>`;
  document.getElementById('gallery').append(...gallery);
  return report;
}

// A side-by-side crop (true | fractured) with the authored text, for reading each difference by eye.
function reviewCard(base, diff, variantOf) {
  const [cx, cy, rx, ry] = diff.at;
  const pad = 20;
  const w = rx * 2 + pad * 2;
  const h = ry * 2 + pad * 2;
  const k = Math.min(1.6, 150 / Math.max(w, h));
  const card = makeCanvas(Math.round(w * k * 2 + 6), Math.round(h * k));
  const ctx = card.getContext('2d');
  const layer = buildFractureLayer(base, diff, variantOf);
  const frac = makeCanvas(PLATE_W, PLATE_H);
  const fctx = frac.getContext('2d');
  fctx.drawImage(base, 0, 0);
  fctx.drawImage(layer.canvas, layer.x, layer.y);
  ctx.drawImage(base, cx - rx - pad, cy - ry - pad, w, h, 0, 0, w * k, h * k);
  ctx.drawImage(frac, cx - rx - pad, cy - ry - pad, w, h, w * k + 6, 0, w * k, h * k);
  const fig = document.createElement('figure');
  fig.style.cssText = 'margin:0;width:330px;color:#eee;font:12px sans-serif';
  const cap = document.createElement('figcaption');
  cap.textContent = `${diff.id}: ${diff.text}`;
  fig.append(card, cap);
  return fig;
}
