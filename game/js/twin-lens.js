// The 2.5x twin lens: the same spot magnified on both plates at once.
export const LENS_ZOOM = 2.5;
export const LENS_RADIUS = 150;

export function drawLens(ctx, source, x, y) {
  const r = LENS_RADIUS;
  const src = r / LENS_ZOOM;
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, x - src, y - src, src * 2, src * 2, x - r, y - r, r * 2, r * 2);
  ctx.restore();
  ctx.save();
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#2a1806';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#d9a441';
  ctx.stroke();
  ctx.fillStyle = '#f6c453';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('2.5×', x, y + r + 30);
  ctx.restore();
}
