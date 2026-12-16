// Progress kept in localStorage: mended plates, stars, best times, discoveries, daily record.
const KEY = 'mended-atlas-2/save/v1';

const blank = () => ({ plates: {}, journal: {}, daily: {}, runs: 0, muted: false });

export function loadSave() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...blank(), ...JSON.parse(raw) } : blank();
  } catch {
    return blank();
  }
}

export function writeSave(save) {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    // Storage full or blocked: the run still plays, it just is not remembered.
  }
}

export function recordPlateResult(save, plateId, result) {
  const prev = save.plates[plateId] ?? { stars: 0, bestSeconds: null, mended: 0 };
  save.plates[plateId] = {
    stars: Math.max(prev.stars, result.stars),
    bestSeconds: prev.bestSeconds === null ? result.seconds : Math.min(prev.bestSeconds, result.seconds),
    mended: prev.mended + 1,
  };
  for (const id of result.found) save.journal[id] = true;
  writeSave(save);
}

export function recordDaily(save, seed, result) {
  save.daily[seed] = { stars: result.stars, seconds: result.seconds };
  writeSave(save);
}

export function resetSave() {
  try { localStorage.removeItem(KEY); } catch { /* nothing to clear */ }
  return blank();
}
