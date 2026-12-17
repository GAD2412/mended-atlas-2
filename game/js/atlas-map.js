// The atlas map: three tiers of plates, unlocked one after another, with stars and the daily plate.
import { TIERS, totalDifferences } from './plate-catalog.js';
import { MODES } from './run-modes.js';
import { atlasJournalCount } from './discovery-journal.js';

export function isUnlocked(plates, save, index) {
  return index === 0 || Boolean(save.plates[plates[index - 1].id]);
}

function starsHtml(n) {
  return [1, 2, 3].map((i) => `<i class="${i <= n ? 'on' : ''}">★</i>`).join('');
}

export function renderAtlas(root, { plates, save, mode, daily, onPlay, onMode, onDaily }) {
  const journal = atlasJournalCount(save, plates);
  const mendedCount = plates.filter((p) => save.plates[p.id]).length;
  const tierBands = TIERS.map((tier) => {
    const cards = plates.map((p, i) => ({ p, i })).filter(({ p }) => p.tier === tier.id).map(({ p, i }) => {
      const open = isUnlocked(plates, save, i);
      const rec = save.plates[p.id];
      const kinds = new Set(p.diffs.map((d) => d.cat)).size;
      const status = rec ? `best ${rec.bestSeconds}s` : open ? 'open' : 'locked';
      return `<button class="plate-card ${open ? '' : 'locked'} ${rec ? 'mended' : ''}" data-plate="${i}" ${open ? '' : 'disabled'}>
        <span class="thumb" style="background-image:url(${p.thumb ?? p.image})"></span>
        <span class="pc-no">${i + 1}</span>
        <span class="pc-stars">${starsHtml(rec?.stars ?? 0)}</span>
        ${open ? '' : `<span class="pc-lock">LOCKED · mend plate ${i} first</span>`}
        <span class="pc-band"><b class="pc-name">${p.name}</b><span class="pc-meta">${p.diffs.length} differences · ${kinds} kinds · ${status}</span></span>
      </button>`;
    }).join('');
    return `<section class="tier-band"><h3>${tier.name}<small>the fracture spreads every ${tier.meterSeconds}s</small></h3><div class="tier-cards">${cards}</div></section>`;
  }).join('');
  const modeButtons = Object.values(MODES).filter((m) => m.id !== 'daily').map((m) =>
    `<button class="mode-btn ${m.id === mode ? 'sel' : ''}" data-mode="${m.id}">${m.label}</button>`).join('');
  root.innerHTML = `
    <header class="atlas-head">
      <h1>THE MENDED ATLAS</h1>
      <p class="atlas-sub">${plates.length} plates · ${totalDifferences()} authored differences · ${TIERS.length} tiers · ${new Set(plates.flatMap((p) => p.diffs.map((d) => d.cat))).size} kinds of change · the fracture spreads while you search</p>
    </header>
    <div class="atlas-bar">
      <div class="modes">${modeButtons}<span class="mode-about">${MODES[mode].about}</span></div>
      <button class="daily-btn" data-daily="1">Daily Plate · ${daily.plate.name}${daily.done ? ' · done ' + starsHtml(daily.done.stars) : ''}</button>
    </div>
    <div class="atlas-map">${tierBands}</div>
    <footer class="atlas-foot">Plates mended ${mendedCount} / ${plates.length} · Journal ${journal.seen} / ${journal.total} discoveries ·
      Click a difference on either plate · H hint · L 2.5× lens · arrows + Space to aim by keyboard · Esc atlas</footer>`;
  root.querySelectorAll('[data-plate]').forEach((b) => b.addEventListener('click', () => onPlay(Number(b.dataset.plate))));
  root.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => onMode(b.dataset.mode)));
  root.querySelector('[data-daily]').addEventListener('click', onDaily);
}
