// The atlas's own charts, painted in code from a fixed scene. `paintChart(kind, changes)`
// draws one chart; each id in `changes` alters one object (a word, a count, a light, a flag).
// Random texture never depends on `changes`, so two paintings differ only where an object changed.
import { seededRandom } from './run-modes.js';

const W = 1200;
const H = 800;
const INK = '#3b2411';
const SEA_INK = 'rgba(40, 70, 90, 0.55)';

function canvas() {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  return c;
}

// ---------- paper, frame and sea ----------
function parchment(ctx, rand, light = '#efdcb0', dark = '#c9a96b') {
  const g = ctx.createRadialGradient(W / 2, H / 2, 120, W / 2, H / 2, 760);
  g.addColorStop(0, light);
  g.addColorStop(1, dark);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 2600; i++) {
    ctx.fillStyle = `rgba(90, 60, 20, ${rand() * 0.07})`;
    ctx.fillRect(rand() * W, rand() * H, 1 + rand() * 2, 1 + rand() * 2);
  }
  for (let i = 0; i < 7; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const r = 30 + rand() * 90;
    const s = ctx.createRadialGradient(x, y, 0, x, y, r);
    s.addColorStop(0, 'rgba(120, 80, 30, 0.10)');
    s.addColorStop(1, 'rgba(120, 80, 30, 0)');
    ctx.fillStyle = s;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
}

function frame(ctx, color = INK) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 6;
  ctx.strokeRect(14, 14, W - 28, H - 28);
  ctx.lineWidth = 2;
  ctx.strokeRect(26, 26, W - 52, H - 52);
  for (let x = 26; x <= W - 26; x += 24) {
    const long = Math.round((x - 26) / 24) % 5 === 0;
    ctx.beginPath();
    ctx.moveTo(x, 26); ctx.lineTo(x, 26 + (long ? 10 : 5));
    ctx.moveTo(x, H - 26); ctx.lineTo(x, H - 26 - (long ? 10 : 5));
    ctx.stroke();
  }
  for (let y = 26; y <= H - 26; y += 24) {
    const long = Math.round((y - 26) / 24) % 5 === 0;
    ctx.beginPath();
    ctx.moveTo(26, y); ctx.lineTo(26 + (long ? 10 : 5), y);
    ctx.moveTo(W - 26, y); ctx.lineTo(W - 26 - (long ? 10 : 5), y);
    ctx.stroke();
  }
  ctx.restore();
}

function blob(cx, cy, rx, ry, rand, n = 46, jag = 0.18) {
  const pts = [];
  const phase = rand() * 6;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = 1 + Math.sin(a * 3 + phase) * jag * 0.6 + (rand() - 0.5) * jag;
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  return pts;
}

function pathOf(ctx, pts, close = true) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    ctx.quadraticCurveTo(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2);
  }
  if (close) ctx.closePath();
}

// Land with rippled coast lines drawn outward into the sea.
function land(ctx, pts, fill = '#e4cb8f') {
  ctx.save();
  for (const [w, a] of [[34, 0.10], [22, 0.16], [12, 0.24]]) {
    pathOf(ctx, pts);
    ctx.lineWidth = w;
    ctx.strokeStyle = `rgba(60, 110, 130, ${a})`;
    ctx.stroke();
  }
  pathOf(ctx, pts);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.restore();
}

function waves(ctx, rand, count, avoid) {
  ctx.save();
  ctx.strokeStyle = SEA_INK;
  ctx.lineWidth = 1.6;
  for (let i = 0; i < count; i++) {
    const x = 40 + rand() * (W - 80);
    const y = 40 + rand() * (H - 80);
    if (avoid(x, y)) continue;
    ctx.beginPath();
    ctx.arc(x, y, 7, Math.PI * 1.1, Math.PI * 1.9);
    ctx.arc(x + 13, y, 7, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  }
  ctx.restore();
}

// ---------- glyphs ----------
function label(ctx, text, x, y, size = 22, style = 'italic', color = INK) {
  ctx.save();
  ctx.font = `${style} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
  ctx.restore();
}

function mountain(ctx, x, y, s, snow = true) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - s, y);
  ctx.lineTo(x - s * 0.1, y - s * 1.3);
  ctx.lineTo(x + s, y);
  ctx.closePath();
  ctx.fillStyle = '#cdb27a';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - s * 0.1, y - s * 1.3);
  ctx.lineTo(x + s, y);
  ctx.lineTo(x + s * 0.15, y);
  ctx.closePath();
  ctx.fillStyle = '#a8894f';
  ctx.fill();
  if (snow) {
    ctx.beginPath();
    ctx.moveTo(x - s * 0.36, y - s * 0.95);
    ctx.lineTo(x - s * 0.1, y - s * 1.3);
    ctx.lineTo(x + s * 0.2, y - s * 0.95);
    ctx.lineTo(x, y - s * 1.02);
    ctx.closePath();
    ctx.fillStyle = '#f7f1e1';
    ctx.fill();
  }
  ctx.beginPath();
  ctx.moveTo(x - s, y);
  ctx.lineTo(x - s * 0.1, y - s * 1.3);
  ctx.lineTo(x + s, y);
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.restore();
}

function tree(ctx, x, y, s, color = '#6f8a3c') {
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y); ctx.lineTo(x, y - s * 0.6);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y - s, s * 0.55, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function house(ctx, x, y, s, roof = '#b8432f') {
  ctx.save();
  ctx.fillStyle = '#f1e4c6';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.fillRect(x - s / 2, y - s * 0.7, s, s * 0.7);
  ctx.strokeRect(x - s / 2, y - s * 0.7, s, s * 0.7);
  ctx.beginPath();
  ctx.moveTo(x - s * 0.65, y - s * 0.7);
  ctx.lineTo(x, y - s * 1.25);
  ctx.lineTo(x + s * 0.65, y - s * 0.7);
  ctx.closePath();
  ctx.fillStyle = roof;
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function town(ctx, x, y, name, roof) {
  house(ctx, x - 16, y + 4, 18, roof);
  house(ctx, x + 6, y, 22, roof);
  house(ctx, x + 26, y + 6, 16, roof);
  label(ctx, name, x + 6, y + 26, 21);
}

function ship(ctx, x, y, s, opts = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-s, 0);
  ctx.quadraticCurveTo(0, s * 0.55, s, 0);
  ctx.lineTo(s * 0.8, -s * 0.12);
  ctx.lineTo(-s * 0.85, -s * 0.12);
  ctx.closePath();
  ctx.fillStyle = '#7a4a22';
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.12); ctx.lineTo(0, -s * 1.5);
  ctx.stroke();
  const sail = opts.sail ?? '#f4ead2';
  for (const [top, h] of [[-1.4, 0.5], [-0.85, 0.6]]) {
    ctx.beginPath();
    ctx.moveTo(-s * 0.55, s * top);
    ctx.quadraticCurveTo(-s * 0.1, s * (top + h / 2), -s * 0.55, s * (top + h));
    ctx.lineTo(s * 0.55, s * (top + h));
    ctx.quadraticCurveTo(s * 0.95, s * (top + h / 2), s * 0.55, s * top);
    ctx.closePath();
    ctx.fillStyle = sail;
    ctx.fill();
    ctx.stroke();
  }
  if (opts.pennant) {
    ctx.beginPath();
    ctx.moveTo(0, -s * 1.5);
    ctx.lineTo(s * 0.55, -s * 1.4);
    ctx.lineTo(0, -s * 1.3);
    ctx.closePath();
    ctx.fillStyle = opts.pennant;
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function serpent(ctx, x, y, humps) {
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.fillStyle = '#5f8a6a';
  for (let i = 0; i < humps; i++) {
    const hx = x + i * 48;
    ctx.beginPath();
    ctx.ellipse(hx, y, 20, 24, 0, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
  }
  const hx = x + humps * 48 - 6;
  ctx.beginPath();
  ctx.moveTo(hx - 8, y);
  ctx.quadraticCurveTo(hx + 4, y - 46, hx + 30, y - 40);
  ctx.quadraticCurveTo(hx + 40, y - 32, hx + 26, y - 26);
  ctx.quadraticCurveTo(hx + 12, y - 24, hx + 12, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(hx + 26, y - 36, 3, 0, Math.PI * 2);
  ctx.fillStyle = INK;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 40, y); ctx.quadraticCurveTo(x - 30, y - 10, x - 20, y);
  ctx.stroke();
  ctx.restore();
}

function whale(ctx, x, y, spout) {
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.fillStyle = '#6d7f93';
  ctx.beginPath();
  ctx.moveTo(x - 60, y);
  ctx.quadraticCurveTo(x - 40, y - 42, x + 20, y - 36);
  ctx.quadraticCurveTo(x + 58, y - 30, x + 62, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 58, y - 2);
  ctx.lineTo(x - 82, y - 24);
  ctx.lineTo(x - 74, y - 2);
  ctx.lineTo(x - 84, y + 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 38, y - 16, 3, 0, Math.PI * 2);
  ctx.fillStyle = INK;
  ctx.fill();
  if (spout) {
    ctx.fillStyle = 'rgba(120, 175, 215, 0.9)';
    ctx.beginPath();
    ctx.moveTo(x + 14, y - 38);
    ctx.quadraticCurveTo(x - 2, y - 62, x + 2, y - 76);
    ctx.quadraticCurveTo(x + 18, y - 68, x + 34, y - 76);
    ctx.quadraticCurveTo(x + 38, y - 62, x + 22, y - 38);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(40, 90, 130, 0.9)';
    ctx.lineWidth = 3;
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath();
      ctx.moveTo(x + 18, y - 38);
      ctx.quadraticCurveTo(x + 18 + dx, y - 70, x + 18 + dx * 2, y - 78);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function compass(ctx, x, y, r, northLetter = 'N') {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.86, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 - Math.PI / 2;
    const len = i % 4 === 0 ? r * 0.98 : i % 2 === 0 ? r * 0.7 : r * 0.5;
    const half = i % 4 === 0 ? 0.16 : 0.12;
    for (const side of [0, 1]) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
      ctx.lineTo(Math.cos(a + (side ? half : -half)) * len * 0.3, Math.sin(a + (side ? half : -half)) * len * 0.3);
      ctx.closePath();
      ctx.fillStyle = side ? (i % 4 === 0 ? '#b8432f' : '#e9d6a6') : (i % 4 === 0 ? '#7c2416' : '#a08452');
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.beginPath();
  ctx.arc(0, 0, 6, 0, Math.PI * 2);
  ctx.fillStyle = '#f6c453';
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  label(ctx, northLetter, x, y - r - 18, 26, 'bold');
}

function rhumbs(ctx, x, y, color = 'rgba(80, 50, 20, 0.22)') {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * 1600, y + Math.sin(a) * 1600);
    ctx.stroke();
  }
  ctx.restore();
}

function cartouche(ctx, x, y, w, h, title, sub) {
  ctx.save();
  ctx.fillStyle = '#f3e6c4';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - w / 2 + 20, y - h / 2);
  ctx.lineTo(x + w / 2 - 20, y - h / 2);
  ctx.quadraticCurveTo(x + w / 2, y - h / 2, x + w / 2 + 14, y - h / 2 - 12);
  ctx.lineTo(x + w / 2, y + h / 2);
  ctx.lineTo(x - w / 2, y + h / 2);
  ctx.lineTo(x - w / 2 - 14, y - h / 2 - 12);
  ctx.quadraticCurveTo(x - w / 2, y - h / 2, x - w / 2 + 20, y - h / 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.lineWidth = 1;
  ctx.strokeRect(x - w / 2 + 8, y - h / 2 + 8, w - 16, h - 16);
  ctx.restore();
  label(ctx, title, x, y - 10, 30, 'bold');
  label(ctx, sub, x, y + 22, 17);
}

function lighthouse(ctx, x, y, lit) {
  ctx.save();
  if (lit) {
    ctx.fillStyle = 'rgba(255, 214, 90, 0.9)';
    ctx.beginPath();
    ctx.moveTo(x, y - 58);
    ctx.lineTo(x - 36, y - 68);
    ctx.lineTo(x - 36, y - 48);
    ctx.closePath();
    ctx.moveTo(x, y - 58);
    ctx.lineTo(x + 36, y - 68);
    ctx.lineTo(x + 36, y - 48);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y - 58, 20, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 12, y); ctx.lineTo(x - 7, y - 50); ctx.lineTo(x + 7, y - 50); ctx.lineTo(x + 12, y);
  ctx.closePath();
  ctx.fillStyle = '#f4ead2';
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#b8432f';
  ctx.fillRect(x - 10, y - 32, 20, 8);
  ctx.fillRect(x - 11, y - 14, 22, 8);
  ctx.fillStyle = lit ? '#ffd76a' : '#4a3a2a';
  ctx.fillRect(x - 7, y - 64, 14, 14);
  ctx.strokeRect(x - 7, y - 64, 14, 14);
  ctx.beginPath();
  ctx.moveTo(x - 9, y - 64); ctx.lineTo(x, y - 74); ctx.lineTo(x + 9, y - 64);
  ctx.closePath();
  ctx.fillStyle = '#7c2416';
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

// ---------- chart I: the Amber Coast ----------
function amberCoast(ctx, has) {
  const rand = seededRandom(1107);
  parchment(ctx, rand);
  ctx.fillStyle = 'rgba(120, 170, 175, 0.28)';
  ctx.fillRect(26, 26, W - 52, H - 52);
  rhumbs(ctx, 930, 560);
  const coast = [[26, 26], [760, 26], [720, 90], [640, 150], [600, 240], [640, 330], [610, 400], [520, 430],
    [470, 520], [400, 560], [300, 590], [200, 610], [120, 640], [26, 650]];
  const coastPts = [];
  for (let i = 0; i < coast.length - 1; i++) {
    const [x0, y0] = coast[i];
    const [x1, y1] = coast[i + 1];
    for (let k = 0; k < 4; k++) {
      const t = k / 4;
      const edge = i === 0 ? 0 : 1;
      coastPts.push([x0 + (x1 - x0) * t + (rand() - 0.5) * 22 * edge, y0 + (y1 - y0) * t + (rand() - 0.5) * 22 * edge]);
    }
  }
  coastPts.push([26, 650]);
  land(ctx, coastPts);
  const island = blob(880, 700, 70, 34, rand);
  land(ctx, island);
  waves(ctx, rand, 140, (x, y) => (x < 660 && y < 600) || Math.hypot(x - 930, y - 560) < 110 || Math.hypot(x - 880, y - 700) < 90);
  for (const [mx, my, s] of [[150, 470, 34], [210, 430, 40], [270, 480, 30], [110, 400, 28], [330, 440, 26]]) mountain(ctx, mx, my, s);
  if (!has('amber-peak')) mountain(ctx, 380, 500, 30);
  for (let i = 0; i < 14; i++) tree(ctx, 400 + (i % 5) * 26 + (Math.floor(i / 5) % 2) * 12, 330 + Math.floor(i / 5) * 26, 14);
  town(ctx, 330, 240, 'Port Alba', has('amber-roofs') ? '#2f6fb8' : '#b8432f');
  town(ctx, 170, 150, has('amber-saltmere') ? 'Saltmore' : 'Saltmere', '#b8432f');
  town(ctx, 520, 110, 'Kestrel Head', '#b8432f');
  lighthouse(ctx, 612, 400, !has('amber-light'));
  ship(ctx, 800, 300, 34);
  ship(ctx, 1060, 200, 30, { pennant: has('amber-pennant') ? '#c0392b' : null });
  ship(ctx, 720, 640, 28);
  serpent(ctx, has('amber-humps') ? 892 : 940, 400, has('amber-humps') ? 4 : 3);
  whale(ctx, 1010, 110, true);
  compass(ctx, 930, 560, 90);
  cartouche(ctx, 300, 700, 420, 96, 'THE AMBER COAST', 'surveyed in the year of the long tide');
  label(ctx, 'Sea of Lanterns', 880, 260, 26);
  frame(ctx);
}

// ---------- chart II: the Isles of Glass ----------
function islesOfGlass(ctx, has) {
  const rand = seededRandom(2203);
  parchment(ctx, rand, '#eadcb8', '#c2a46a');
  ctx.fillStyle = 'rgba(90, 150, 170, 0.34)';
  ctx.fillRect(26, 26, W - 52, H - 52);
  rhumbs(ctx, 170, 170);
  const isles = [
    { id: 'Vell', x: 420, y: 230, rx: 120, ry: 70 },
    { id: 'Ostra', x: 760, y: 190, rx: 90, ry: 60 },
    { id: 'Myrrh', x: 980, y: 380, rx: 110, ry: 80 },
    { id: 'Cinder', x: 600, y: 470, rx: 130, ry: 75 },
    { id: 'Lorn', x: 270, y: 520, rx: 80, ry: 55 },
    { id: 'Pell', x: 860, y: 640, rx: 70, ry: 45 },
  ];
  const shapes = isles.map((i) => blob(i.x, i.y, i.rx, i.ry, rand, 40, 0.24));
  waves(ctx, rand, 170, (x, y) => isles.some((i) => Math.hypot((x - i.x) / (i.rx + 40), (y - i.y) / (i.ry + 40)) < 1) || Math.hypot(x - 170, y - 170) < 110);
  shapes.forEach((s) => land(ctx, s, '#dfc88f'));
  if (!has('isles-islet')) land(ctx, blob(1080, 600, 34, 22, seededRandom(91), 24, 0.2), '#dfc88f');
  // the stone bridge between Vell and Ostra
  if (!has('isles-bridge')) {
    ctx.save();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.fillStyle = '#b9a07a';
    ctx.beginPath();
    ctx.rect(536, 200, 136, 14);
    ctx.fill();
    ctx.stroke();
    for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(553 + k * 34, 214, 10, Math.PI, 0); ctx.stroke(); }
    ctx.restore();
  }
  const palms = has('isles-palms') ? 4 : 3;
  for (let k = 0; k < palms; k++) tree(ctx, 940 + k * 30, 390 - (k % 2) * 14, 18, '#4f7a2a');
  for (const [mx, my, s] of [[580, 470, 34], [630, 455, 28], [380, 228, 30]]) mountain(ctx, mx, my, s, false);
  // a smoking peak on Cinder
  ctx.save();
  ctx.fillStyle = 'rgba(90, 80, 70, 0.35)';
  for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(588 + k * 8, 400 - k * 18, 10 + k * 4, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
  town(ctx, 450, 250, 'Vellharbour', '#b8432f');
  town(ctx, 760, 200, has('isles-ostra') ? 'Oster' : 'Ostra', '#b8432f');
  town(ctx, 1000, 420, 'Myrrhgate', '#b8432f');
  town(ctx, 260, 530, 'Lorn', has('isles-lorn') ? '#3f8a4a' : '#b8432f');
  label(ctx, 'PELL', 860, 640, 20, 'bold');
  label(ctx, 'CINDER', 640, 520, 22, 'bold');
  ship(ctx, 640, 330, 30, { sail: has('isles-sail') ? '#b8432f' : '#f4ead2' });
  ship(ctx, 1080, 200, 26);
  ship(ctx, 420, 650, 30, { pennant: '#2f6fb8' });
  whale(ctx, 220, 360, !has('isles-spout'));
  compass(ctx, 170, 170, 84);
  // anchorage mark
  ctx.save();
  ctx.translate(760, 330);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -22, 6, 0, Math.PI * 2);
  ctx.moveTo(0, -16); ctx.lineTo(0, 18);
  ctx.moveTo(-12, -6); ctx.lineTo(12, -6);
  ctx.moveTo(-18, 4); ctx.quadraticCurveTo(-14, 20, 0, 20); ctx.quadraticCurveTo(14, 20, 18, 4);
  ctx.stroke();
  ctx.restore();
  cartouche(ctx, 960, 735, 380, 80, 'THE ISLES OF GLASS', 'six islands, one bridge, many tides');
  frame(ctx);
}

// ---------- chart III: the Northern Stars ----------
function star(ctx, x, y, r, color = '#fff6d8') {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function constellation(ctx, pts, links, name, lx, ly, skip = -1, cut = -1) {
  ctx.save();
  ctx.strokeStyle = 'rgba(246, 196, 83, 0.8)';
  ctx.lineWidth = 3;
  links.forEach(([a, b], i) => {
    if (i === cut) return;
    ctx.beginPath();
    ctx.moveTo(pts[a][0], pts[a][1]);
    ctx.lineTo(pts[b][0], pts[b][1]);
    ctx.stroke();
  });
  ctx.restore();
  pts.forEach(([x, y, r], i) => { if (i !== skip) star(ctx, x, y, r); });
  label(ctx, name, lx, ly, 20, 'italic', '#e9d6a6');
}

function moon(ctx, x, y, r, phase) {
  ctx.save();
  ctx.fillStyle = '#2b3550';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f3e7c2';
  ctx.beginPath();
  ctx.arc(x, y, r, -Math.PI / 2, Math.PI / 2, phase < 0);
  ctx.ellipse(x, y, Math.abs(Math.cos(phase * Math.PI)) * r, r, 0, Math.PI / 2, -Math.PI / 2, Math.abs(phase) > 0.5 ? phase > 0 : phase < 0);
  ctx.fill();
  ctx.strokeStyle = '#e9d6a6';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function planet(ctx, x, y, r, color, ringTilt) {
  ctx.save();
  const g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.4, 2, x, y, r);
  g.addColorStop(0, '#fff');
  g.addColorStop(0.25, color);
  g.addColorStop(1, '#1b1209');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  if (ringTilt !== null) {
    ctx.strokeStyle = '#e9d6a6';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 1.9, r * 0.5, ringTilt, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function northernStars(ctx, has) {
  const rand = seededRandom(3301);
  const g = ctx.createRadialGradient(W / 2, H / 2, 80, W / 2, H / 2, 760);
  g.addColorStop(0, '#24345a');
  g.addColorStop(1, '#0c1226');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = `rgba(255, 250, 230, ${0.2 + rand() * 0.6})`;
    const s = rand() < 0.92 ? 1 : 2;
    ctx.fillRect(40 + rand() * (W - 80), 40 + rand() * (H - 80), s, s);
  }
  // the great circle of the hours
  ctx.save();
  ctx.strokeStyle = 'rgba(233, 214, 166, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(600, 400, 330, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(600, 400, 300, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(600 + Math.cos(a) * 300, 400 + Math.sin(a) * 300);
    ctx.lineTo(600 + Math.cos(a) * 330, 400 + Math.sin(a) * 330);
    ctx.stroke();
  }
  ctx.restore();
  const roman = ['XII', 'III', 'VI', 'IX'];
  roman.forEach((r, i) => {
    const a = (i / 4) * Math.PI * 2 - Math.PI / 2;
    label(ctx, r, 600 + Math.cos(a) * 356, 400 + Math.sin(a) * 356, 22, 'bold', '#e9d6a6');
  });
  constellation(ctx, [[470, 220, 9], [520, 250, 7], [575, 238, 8], [620, 280, 10], [680, 270, 7], [700, 220, 8], [650, 200, 9]],
    [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]], 'The Ladle', 590, 320, has('stars-ladle') ? 6 : -1);
  constellation(ctx, [[430, 470, 8], [470, 520, 10], [520, 560, 7], [470, 590, 7], [410, 560, 8]],
    [[0, 1], [1, 2], [1, 3], [1, 4]], 'The Kite', 470, 630, -1, has('stars-kite') ? 0 : -1);
  constellation(ctx, [[700, 460, 8], [740, 500, 9], [790, 480, 7], [830, 520, 10], [780, 560, 7]],
    [[0, 1], [1, 2], [2, 3], [3, 4], [4, 1]], has('stars-name') ? 'The Hare' : 'The Hart', 770, 600);
  for (let i = 0; i < 5; i++) moon(ctx, 120 + i * 60, 90, 22, has('stars-moon') && i === 3 ? -0.25 : -0.9 + i * 0.4);
  label(ctx, 'phases of the moon', 240, 136, 17, 'italic', '#e9d6a6');
  planet(ctx, 1040, 150, 34, has('stars-planet') ? '#6fb3c9' : '#d9a441', -0.35);
  planet(ctx, 160, 640, 26, '#b8432f', null);
  planet(ctx, 1050, 640, 22, '#8ea0c9', has('stars-ring') ? 0.45 : -0.45);
  // a comet crossing the upper sky
  ctx.save();
  // the comet's head is at one end of its tail; the fracture swaps the ends
  const [hx, hy, ex, ey] = has('stars-comet') ? [942, 48, 840, 86] : [838, 88, 940, 50];
  const tail = ctx.createLinearGradient(hx, hy, ex, ey);
  tail.addColorStop(0, 'rgba(255, 246, 216, 0.95)');
  tail.addColorStop(1, 'rgba(255, 246, 216, 0.45)');
  ctx.strokeStyle = tail;
  ctx.lineWidth = 16;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(hx, hy);
  ctx.lineTo(ex, ey);
  ctx.stroke();
  ctx.restore();
  star(ctx, hx, hy, 10);
  star(ctx, 600, 400, 16, '#ffe08a');
  label(ctx, 'Polaris', 600, 430, 18, 'italic', '#ffe08a');
  cartouche(ctx, 600, 735, 420, 76, 'THE NORTHERN STARS', 'as seen from the atlas tower at midwinter');
  frame(ctx, '#e9d6a6');
}

// ---------- chart IV: the Mountain Pass ----------
function windmill(ctx, x, y, turn) {
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.fillStyle = '#f1e4c6';
  ctx.beginPath();
  ctx.moveTo(x - 14, y); ctx.lineTo(x - 9, y - 40); ctx.lineTo(x + 9, y - 40); ctx.lineTo(x + 14, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.translate(x, y - 40);
  ctx.rotate(turn);
  ctx.fillStyle = '#a8894f';
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.fillRect(2, -4, 30, 8);
    ctx.strokeRect(2, -4, 30, 8);
  }
  ctx.restore();
}

function castle(ctx, x, y, flag) {
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.fillStyle = '#d8cbb0';
  ctx.fillRect(x - 40, y - 34, 80, 34);
  ctx.strokeRect(x - 40, y - 34, 80, 34);
  for (const tx of [-40, 22]) {
    ctx.fillRect(x + tx, y - 60, 18, 60);
    ctx.strokeRect(x + tx, y - 60, 18, 60);
    for (let k = 0; k < 3; k++) ctx.strokeRect(x + tx + k * 6, y - 66, 4, 6);
  }
  ctx.fillStyle = '#3b2411';
  ctx.beginPath();
  ctx.arc(x, y - 10, 9, Math.PI, 0);
  ctx.fillRect(x - 9, y - 10, 18, 10);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 31, y - 60); ctx.lineTo(x + 31, y - 92);
  ctx.stroke();
  ctx.fillStyle = flag;
  ctx.beginPath();
  ctx.moveTo(x + 31, y - 92); ctx.lineTo(x + 58, y - 84); ctx.lineTo(x + 31, y - 76);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function mountainPass(ctx, has) {
  const rand = seededRandom(4409);
  parchment(ctx, rand, '#f0dfb4', '#c7a568');
  // river from the north-east to the south-west
  const river = [[1180, 120], [1040, 190], [930, 300], [860, 330], [760, 420], [640, 470], [520, 560], [380, 600], [220, 700], [40, 760]];
  ctx.save();
  ctx.strokeStyle = 'rgba(70, 130, 160, 0.85)';
  ctx.lineWidth = 18;
  ctx.lineCap = 'round';
  pathOf(ctx, river, false);
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.restore();
  // the tarn below the hold
  if (!has('pass-tarn')) {
    ctx.save();
    ctx.fillStyle = 'rgba(70, 130, 160, 0.85)';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(604, 404, 34, 20, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  // the road through the pass
  ctx.save();
  ctx.setLineDash([14, 10]);
  ctx.strokeStyle = '#7a4a22';
  ctx.lineWidth = 4;
  pathOf(ctx, [[60, 300], [200, 330], [330, 300], [470, 260], [600, 250], [720, 300], [800, 380], [860, 470], [980, 560], [1150, 600]], false);
  ctx.stroke();
  ctx.restore();
  for (const [mx, my, s] of [[120, 200, 46], [200, 170, 56], [300, 190, 42], [380, 150, 52], [470, 170, 40],
    [560, 130, 54], [650, 150, 44], [740, 120, 50], [840, 160, 40]]) mountain(ctx, mx, my, s);
  const forest = [];
  for (let i = 0; i < 26; i++) forest.push([150 + (i % 9) * 30 + (rand() - 0.5) * 10, 470 + Math.floor(i / 9) * 30 + (rand() - 0.5) * 10]);
  forest.forEach(([fx, fy], i) => { if (!(has('pass-tree') && i === 13)) tree(ctx, fx, fy, 16, '#557a32'); });
  for (let i = 0; i < 12; i++) tree(ctx, 980 + (i % 4) * 28, 330 + Math.floor(i / 4) * 28, 14, '#4c6e2c');
  // bridge where the road crosses the river
  if (!has('pass-bridge')) {
    ctx.save();
    ctx.fillStyle = '#b9a07a';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.translate(840, 410);
    ctx.rotate(-0.6);
    ctx.fillRect(-34, -9, 68, 18);
    ctx.strokeRect(-34, -9, 68, 18);
    ctx.restore();
  }
  castle(ctx, 560, 300, has('pass-flag') ? '#2f6fb8' : '#b8432f');
  label(ctx, 'Hold of Saint Imre', 560, 330, 21);
  windmill(ctx, 330, 420, has('pass-mill') ? Math.PI / 4 : 0);
  town(ctx, 980, 560, 'Fennick', has('pass-roofs') ? '#6b6f78' : '#b8432f');
  town(ctx, 160, 340, 'Ashcombe', '#b8432f');
  // signpost
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(700, 300); ctx.lineTo(700, 250);
  ctx.stroke();
  ctx.fillStyle = '#d6b27a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(700, 256); ctx.lineTo(752, 256); ctx.lineTo(764, 266); ctx.lineTo(752, 276); ctx.lineTo(700, 276);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  label(ctx, has('pass-sign') ? 'IV mi' : 'III mi', 730, 266, 14, 'bold');
  compass(ctx, 1060, 700, 62);
  cartouche(ctx, 420, 735, 400, 72, 'THE MOUNTAIN PASS', 'the high road from Ashcombe to Fennick');
  frame(ctx);
}

const CHARTS = { amber: amberCoast, isles: islesOfGlass, stars: northernStars, pass: mountainPass };

const cache = new Map();
export function paintChart(kind, changes = []) {
  const key = `${kind}|${[...changes].sort().join(',')}`;
  if (cache.has(key)) return cache.get(key);
  const c = canvas();
  const set = new Set(changes);
  CHARTS[kind](c.getContext('2d'), (id) => set.has(id));
  cache.set(key, c);
  return c;
}
