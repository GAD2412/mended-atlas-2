// Run modes and the seeded choice of which differences start active.
import { TIERS } from './plate-catalog.js';

export const MAX_SPREADS = 3;

export const MODES = {
  expedition: { id: 'expedition', label: 'Expedition', meter: true, spreads: true, stars: true,
    about: 'The fracture spreads while you search. Mend fast to keep it small.' },
  relaxed: { id: 'relaxed', label: 'Relaxed', meter: false, spreads: false, stars: false,
    about: 'No meter, no spreading. Every crack in the pool is open from the start.' },
  daily: { id: 'daily', label: 'Daily Plate', meter: true, spreads: true, stars: true,
    about: "Today's plate and today's cracks, the same for everyone, offline." },
};

// Mulberry32: small, fast, deterministic.
export function seededRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffled(list, rand) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function dailySeed(date = new Date()) {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
}

export function dailyPlateIndex(plateCount, date = new Date()) {
  return seededRandom(dailySeed(date))() * plateCount | 0;
}

// Split a plate's pool into the cracks open at the start and the dormant ones in spread order.
export function dealDifferences(plate, mode, seed) {
  const tier = TIERS[plate.tier - 1];
  const rand = seededRandom(seed);
  const order = shuffled(plate.diffs.map((d) => d.id), rand);
  if (!MODES[mode].spreads) return { active: order, dormant: [], meterSeconds: 0 };
  // Keep at least one easy crack open so every run starts with a foothold.
  const easy = order.find((id) => plate.diffs.find((d) => d.id === id).lv === 1);
  const rest = order.filter((id) => id !== easy);
  // Small pools (the charts) still keep three cracks dormant for the fracture to spread into.
  const startActive = Math.min(tier.startActive, plate.diffs.length - 3);
  const active = [easy, ...rest.slice(0, startActive - 1)].filter(Boolean);
  const dormant = order.filter((id) => !active.includes(id));
  return { active, dormant, meterSeconds: tier.meterSeconds };
}
