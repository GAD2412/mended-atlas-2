// Builds the fractured look of one difference as a small layer canvas.
// Everything happens inside the difference's ellipse, so the fractured plate
// equals the true plate pixel for pixel outside every active ellipse.

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function filterFor(v) {
  const parts = [];
  if (v.h) parts.push(`hue-rotate(${v.h}deg)`);
  if (v.s !== undefined) parts.push(`saturate(${v.s})`);
  if (v.l !== undefined) parts.push(`brightness(${v.l})`);
  return parts.join(' ') || 'none';
}

// Draw `source` (a full plate) transformed by the difference's operation, centred on the ellipse.
// `variant` is the plate painted with this one object changed (charts only, op 'state').
function drawTransformed(ctx, source, diff, variant) {
  const [cx, cy, rx, ry] = diff.at;
  ctx.save();
  ctx.translate(rx, ry);
  switch (diff.op) {
    case 'state': source = variant; break;
    case 'flipH': ctx.scale(-1, 1); break;
    case 'flipV': ctx.scale(1, -1); break;
    case 'rotate': ctx.rotate((diff.v * Math.PI) / 180); break;
    case 'scale': ctx.scale(diff.v, diff.v); break;
    case 'tint': ctx.filter = filterFor(diff.v); break;
    case 'patch': ctx.translate(-diff.v[0], -diff.v[1]); break;
    default: throw new Error(`unknown fracture op ${diff.op}`);
  }
  ctx.drawImage(source, -cx, -cy);
  ctx.restore();
}

// Soft elliptical mask: opaque core, feathered rim, nothing outside the ellipse.
function applyEllipseMask(ctx, rx, ry) {
  ctx.save();
  ctx.globalCompositeOperation = 'destination-in';
  ctx.translate(rx, ry);
  ctx.scale(rx, ry);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, 'rgba(0,0,0,1)');
  g.addColorStop(0.72, 'rgba(0,0,0,1)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function buildFractureLayer(source, diff, variantOf = null) {
  const [cx, cy, rx, ry] = diff.at;
  const layer = makeCanvas(Math.ceil(rx * 2), Math.ceil(ry * 2));
  const ctx = layer.getContext('2d');
  drawTransformed(ctx, source, diff, diff.op === 'state' ? variantOf(diff.id) : null);
  applyEllipseMask(ctx, rx, ry);
  return { canvas: layer, x: cx - rx, y: cy - ry };
}

export function plateCanvasFrom(image, w, h) {
  const c = makeCanvas(w, h);
  c.getContext('2d').drawImage(image, 0, 0, w, h);
  return c;
}

export { makeCanvas };
