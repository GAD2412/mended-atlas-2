// Boot, screens and input for The Mended Atlas.
import { PLATES, TIERS } from './plate-catalog.js';
import { MODES, dailySeed, dailyPlateIndex } from './run-modes.js';
import { PlateSession, HINTS_PER_PLATE } from './plate-session.js';
import { PlateRenderer } from './plate-renderer.js';
import { renderJournal, renderPlateJournal, renderCrackPool, renderKinds, atlasJournalCount } from './discovery-journal.js';
import { renderAtlas, isUnlocked } from './atlas-map.js';
import { loadSave, writeSave, recordPlateResult, recordDaily } from './save-store.js';
import { sound } from './sound-synth.js';
import { PLATE_W, PLATE_H } from './plate-catalog.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);

const state = {
  save: loadSave(),
  mode: params.get('mode') ?? 'expedition',
  plateIndex: 0,
  session: null,
  daily: false,
  last: performance.now(),
  clock: 0,
  shiftLens: false,
};
sound.setMuted(state.save.muted);
const renderer = new PlateRenderer($('trueCanvas'), $('fracCanvas'));
const plateSources = new Map();

// ---------- stage scaling ----------
function fitStage() {
  const s = Math.min(innerWidth / 1280, innerHeight / 700);
  if (!$('stage')) return;
  $('stage').style.transform = `translate(-50%, -50%) scale(${s})`;
}
addEventListener('resize', fitStage);
fitStage();

// ---------- plate sources ----------
function loadPlateSource(plate) {
  if (plateSources.has(plate.id)) return plateSources.get(plate.id);
  const promise = plate.paint
    ? Promise.resolve(plate.paint())
    : new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`could not load ${plate.image}`));
      img.src = plate.image;
    });
  plateSources.set(plate.id, promise);
  return promise;
}

// ---------- atlas ----------
function todaysDaily() {
  const seed = dailySeed();
  return { seed, index: dailyPlateIndex(PLATES.length), plate: PLATES[dailyPlateIndex(PLATES.length)], done: state.save.daily[seed] };
}

function showAtlas() {
  state.session = null;
  $('play').classList.add('hidden');
  $('atlas').classList.remove('hidden');
  renderAtlas($('atlas'), {
    plates: PLATES,
    save: state.save,
    mode: state.mode,
    daily: todaysDaily(),
    onPlay: (i) => startPlate(i, false),
    onMode: (m) => { state.mode = m; showAtlas(); },
    onDaily: () => startPlate(todaysDaily().index, true),
  });
}

// ---------- play ----------
async function startPlate(index, daily) {
  const plate = PLATES[index];
  state.plateIndex = index;
  state.daily = daily;
  state.save.runs += 1;
  writeSave(state.save);
  const modeId = daily ? 'daily' : state.mode;
  const seed = daily ? dailySeed() : Number(params.get('seed') ?? (Date.now() % 1e9) + state.save.runs);
  const source = await loadPlateSource(plate);
  renderer.load(source, plate.diffs, plate.variant);
  state.session = new PlateSession(plate, modeId, seed);
  $('atlas').classList.add('hidden');
  $('play').classList.remove('hidden');
  $('complete').classList.add('hidden');
  $('hudTier').textContent = `Tier ${['I', 'II', 'III'][plate.tier - 1]} · Plate ${index + 1}/${PLATES.length} · ${MODES[modeId].label}`;
  $('hudName').textContent = plate.name;
  renderJournal($('journal'), state.session);
  renderAtlasLine();
  updateHud();
}

// How deep the atlas runs, under the journal: plates, tiers and differences written so far.
function renderAtlasLine() {
  const { total } = atlasJournalCount(state.save, PLATES);
  const mended = PLATES.filter((p) => state.save.plates[p.id]).length;
  const kinds = new Set(PLATES.flatMap((p) => p.diffs.map((d) => d.cat))).size;
  $('atlasLine').textContent = `${PLATES.length} plates · ${TIERS.length} tiers · ${total} differences · ${kinds} kinds of change · ${mended}/${PLATES.length} mended`;
}

function updateHud() {
  const s = state.session;
  if (!s) return;
  $('hudLeft').textContent = s.remaining;
  const sleeping = s.spreadsLeft;
  $('hudFound').textContent = `FOUND ${s.found.length}${s.mode.spreads ? ` · ${sleeping} MAY SPREAD` : ''}`;
  const mins = Math.floor(s.elapsed / 60);
  const secs = String(Math.floor(s.elapsed % 60)).padStart(2, '0');
  $('hudClock').textContent = `${mins}:${secs}`;
  $('hudMisses').textContent = `${s.misses} MISS${s.misses === 1 ? '' : 'ES'}`;
  $('hudScore').textContent = s.score.toLocaleString('en-US');
  $('hudStreak').textContent = `×${Math.min(s.streak, 5)}`;
  $('hudStreak').parentElement.classList.toggle('hot', s.streak >= 2);
  $('hintCount').textContent = HINTS_PER_PLATE - s.hintsUsed;
  $('btnHint').disabled = s.hintsUsed >= HINTS_PER_PLATE || s.done;
  $('meterFill').style.width = `${Math.round(s.meter.fraction * 100)}%`;
  let text;
  if (!s.mode.meter) text = 'Relaxed: the fracture is still. Take your time.';
  else if (s.done) text = 'The plate is mended.';
  else if (s.meter.enabled) text = `FRACTURE SPREADS IN ${s.meter.secondsLeft}s · ${sleeping} spread${sleeping === 1 ? '' : 's'} left`;
  else text = `The fracture has spread ${s.spreads}× and can spread no further.`;
  $('meterText').textContent = text;
  renderCrackPool($('pool'), s);
  renderKinds($('kinds'), s);
}

let toastTimer = 0;
function toast(message, good = false) {
  const t = $('toast');
  t.textContent = message;
  t.classList.toggle('good', good);
  t.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.add('hidden'), 1800);
}

function clickPlate(x, y) {
  const s = state.session;
  if (!s || s.done) return;
  const r = s.click(x, y);
  if (r.kind === 'found') {
    renderer.markMend(r.diff.id, state.clock);
    sound.mend(r.n);
    renderJournal($('journal'), s);
    if (s.done) setTimeout(completePlate, 1100);
  } else if (r.kind === 'miss') {
    renderer.markMiss(x, y, state.clock);
    sound.miss();
  }
  updateHud();
}

function useHint() {
  const s = state.session;
  if (!s) return;
  const h = s.hint();
  if (!h) return;
  renderer.showHint(h, state.clock);
  sound.hint();
  updateHud();
}

function completePlate() {
  const s = state.session;
  if (!s) return;
  const plate = s.plate;
  const result = s.result();
  const firstAll = PLATES.every((p) => p.id === plate.id || state.save.plates[p.id]) && !state.save.plates[plate.id];
  recordPlateResult(state.save, plate.id, result);
  if (state.daily) recordDaily(state.save, dailySeed(), result);
  sound.complete();
  $('doneTitle').textContent = firstAll ? 'THE ATLAS IS WHOLE' : state.daily ? 'DAILY PLATE MENDED' : 'PLATE MENDED';
  $('doneStars').innerHTML = s.mode.stars ? [1, 2, 3].map((i) => `<i class="${i <= result.stars ? 'on' : ''}">★</i>`).join('') : '';
  renderAtlasLine();
  $('doneStats').textContent = `${plate.name}: ${result.found.length} cracks mended in ${result.seconds}s · score ${result.score.toLocaleString('en-US')} · best streak ×${Math.min(result.bestStreak, 5)} · ${result.misses} misses · ${result.hints} hints · the fracture spread ${result.spreads}×`
    + (firstAll ? ' · every plate of the atlas is mended.' : '');
  renderPlateJournal($('doneJournal'), s);
  $('btnNext').disabled = state.plateIndex + 1 >= PLATES.length;
  $('complete').classList.remove('hidden');
}

// ---------- input ----------
function platePoint(evt) {
  const rect = evt.currentTarget.getBoundingClientRect();
  return {
    x: ((evt.clientX - rect.left) / rect.width) * PLATE_W,
    y: ((evt.clientY - rect.top) / rect.height) * PLATE_H,
  };
}

for (const canvas of [$('trueCanvas'), $('fracCanvas')]) {
  canvas.addEventListener('pointermove', (e) => { renderer.cursor = { ...platePoint(e), keyboard: false }; });
  canvas.addEventListener('pointerleave', () => { if (!renderer.cursor?.keyboard) renderer.cursor = null; });
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    const p = platePoint(e);
    clickPlate(p.x, p.y);
  });
}

function toggleLens() {
  renderer.lensOn = !renderer.lensOn;
  $('btnLens').classList.toggle('on', renderer.lensOn);
}

$('btnHint').addEventListener('click', useHint);
$('btnLens').addEventListener('click', toggleLens);
$('btnAtlas').addEventListener('click', showAtlas);
$('btnBack').addEventListener('click', showAtlas);
$('btnReplay').addEventListener('click', () => startPlate(state.plateIndex, false));
$('btnNext').addEventListener('click', () => {
  const next = state.plateIndex + 1;
  if (next < PLATES.length && isUnlocked(PLATES, state.save, next)) startPlate(next, false);
});

addEventListener('keydown', (e) => {
  const s = state.session;
  if (e.key === 'Escape') { showAtlas(); return; }
  if (e.key === 'm' || e.key === 'M') { state.save.muted = !state.save.muted; sound.setMuted(state.save.muted); writeSave(state.save); return; }
  if (!s) return;
  if (e.key === 'Shift' && !renderer.lensOn) { state.shiftLens = true; renderer.lensOn = true; }
  if (e.key === 'h' || e.key === 'H') useHint();
  if (e.key === 'l' || e.key === 'L') toggleLens();
  if (s.done && (e.key === 'n' || e.key === 'N')) $('btnNext').click();
  const step = e.shiftKey ? 60 : 20;
  const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
  if (moves[e.key]) {
    e.preventDefault();
    const c = renderer.cursor ?? { x: PLATE_W / 2, y: PLATE_H / 2 };
    renderer.cursor = {
      x: Math.max(0, Math.min(PLATE_W, c.x + moves[e.key][0])),
      y: Math.max(0, Math.min(PLATE_H, c.y + moves[e.key][1])),
      keyboard: true,
    };
  }
  if ((e.key === ' ' || e.key === 'Enter') && renderer.cursor && !s.done) {
    e.preventDefault();
    clickPlate(renderer.cursor.x, renderer.cursor.y);
  }
});
addEventListener('keyup', (e) => {
  if (e.key === 'Shift' && state.shiftLens) { state.shiftLens = false; renderer.lensOn = false; }
});

// ---------- loop ----------
function frame(now) {
  const dt = Math.min(0.1, (now - state.last) / 1000);
  state.last = now;
  state.clock += dt;
  const s = state.session;
  if (s && $('play').classList.contains('hidden') === false) {
    const opened = s.tick(dt);
    if (opened) {
      renderer.markSpread(state.clock);
      sound.spread();
      toast(`The fracture spreads! A new crack opened (${s.spreads} of 3)`);
    }
    renderer.render(s, state.clock);
    updateHud();
  }
  requestAnimationFrame(frame);
}

async function boot() {
  if (params.has('validate')) {
    const { runFairnessCheck } = await import('./fairness-check.js');
    await runFairnessCheck(PLATES, loadPlateSource);
    return;
  }
  if (params.has('plate')) startPlate(Math.max(0, Math.min(PLATES.length - 1, Number(params.get('plate')) - 1)), false);
  else showAtlas();
  requestAnimationFrame(frame);
}
boot();
