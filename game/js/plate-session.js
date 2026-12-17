// One run of one plate: which cracks are open, found, dormant; misses, spreads, hints, time.
import { dealDifferences, MODES, MAX_SPREADS } from './run-modes.js';
import { FractureMeter, FIND_RELIEF, MISS_PENALTY, HINT_PENALTY } from './spread-meter.js';
import { locateDifference } from './hit-test.js';

export const HINTS_PER_PLATE = 3;
export const STREAK_CAP = 5;

// Points for a find: harder cracks pay more, and a run of finds without a miss multiplies them.
export function findPoints(level, streak) {
  return 100 * (level ?? 1) * Math.min(streak, STREAK_CAP);
}

export class PlateSession {
  constructor(plate, modeId, seed) {
    this.plate = plate;
    this.mode = MODES[modeId];
    this.seed = seed;
    this.byId = new Map(plate.diffs.map((d) => [d.id, d]));
    const deal = dealDifferences(plate, modeId, seed);
    this.open = deal.active.slice(); // ids open in the fractured plate, in opening order
    this.dormant = deal.dormant.slice();
    this.meter = new FractureMeter(this.mode.meter ? deal.meterSeconds : 0);
    this.found = []; // { id, n, at: seconds }
    this.misses = 0;
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.spreads = 0;
    this.hintsUsed = 0;
    this.hintStage = new Map(); // diff id -> hint stage reached (1 broad, 2 narrow)
    this.elapsed = 0;
    this.done = false;
  }

  isFound(id) {
    return this.found.some((f) => f.id === id);
  }

  unfoundOpen() {
    return this.open.filter((id) => !this.isFound(id)).map((id) => this.byId.get(id));
  }

  get remaining() {
    return this.unfoundOpen().length;
  }

  get spreadsLeft() {
    return this.mode.spreads ? Math.min(MAX_SPREADS - this.spreads, this.dormant.length) : 0;
  }

  // A click at plate pixels (x, y), on either panel.
  click(x, y) {
    if (this.done) return { kind: 'idle' };
    const hit = locateDifference(x, y, this.unfoundOpen());
    if (hit) {
      this.streak += 1;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
      const points = findPoints(hit.lv, this.streak);
      this.score += points;
      const entry = { id: hit.id, n: this.found.length + 1, at: this.elapsed, points, streak: this.streak };
      this.found.push(entry);
      this.meter.relieve(FIND_RELIEF);
      if (this.remaining === 0) this.finish();
      return { kind: 'found', diff: hit, n: entry.n, points, streak: this.streak };
    }
    const already = this.found.map((f) => this.byId.get(f.id));
    if (locateDifference(x, y, already)) return { kind: 'repeat' };
    this.misses += 1;
    this.streak = 0;
    this.meter.feed(MISS_PENALTY);
    return { kind: 'miss' };
  }

  // Advance time; returns the diff that spread open, if any.
  tick(dt) {
    if (this.done) return null;
    this.elapsed += dt;
    if (!this.meter.tick(dt)) return null;
    if (this.spreadsLeft <= 0) {
      this.meter.stop();
      return null;
    }
    const id = this.dormant.shift();
    this.open.push(id);
    this.spreads += 1;
    if (this.spreadsLeft <= 0) this.meter.stop();
    return this.byId.get(id);
  }

  // The crack a hint points at, and how precise the hint is now.
  hint() {
    if (this.done || this.hintsUsed >= HINTS_PER_PLATE) return null;
    const target = this.unfoundOpen()[0];
    if (!target) return null;
    const stage = Math.min(2, (this.hintStage.get(target.id) ?? 0) + 1);
    this.hintStage.set(target.id, stage);
    this.hintsUsed += 1;
    this.meter.feed(HINT_PENALTY);
    return { diff: target, stage };
  }

  finish() {
    this.done = true;
    this.meter.stop();
  }

  get stars() {
    if (!this.mode.stars) return 0;
    if (this.spreads === 0 && this.misses <= 3 && this.hintsUsed === 0) return 3;
    if (this.spreads <= 1 && this.misses <= 8) return 2;
    return 1;
  }

  result() {
    return {
      stars: this.stars,
      seconds: Math.round(this.elapsed),
      found: this.found.map((f) => f.id),
      misses: this.misses,
      score: this.score,
      bestStreak: this.bestStreak,
      spreads: this.spreads,
      hints: this.hintsUsed,
    };
  }
}
