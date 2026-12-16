// Which crack, if any, a click in plate pixels lands on.
// A small tolerance (in plate pixels) forgives a near miss on the ellipse rim.
export const HIT_TOLERANCE = 14;

export function ellipseDistance(x, y, at, pad = 0) {
  const [cx, cy, rx, ry] = at;
  const nx = (x - cx) / (rx + pad);
  const ny = (y - cy) / (ry + pad);
  return Math.sqrt(nx * nx + ny * ny);
}

// candidates: diffs that can still be found. Returns the closest one hit, or null.
export function locateDifference(x, y, candidates) {
  let best = null;
  let bestDist = Infinity;
  for (const diff of candidates) {
    const dist = ellipseDistance(x, y, diff.at, HIT_TOLERANCE);
    if (dist <= 1 && dist < bestDist) {
      best = diff;
      bestDist = dist;
    }
  }
  return best;
}

export function isInsideAny(x, y, diffs) {
  return diffs.some((diff) => ellipseDistance(x, y, diff.at, HIT_TOLERANCE) <= 1);
}
