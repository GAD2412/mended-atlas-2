// The discovery journal: one authored line per mended crack, never an unfound one.
const CATEGORY_MARK = { Colour: '◐', Gone: '○', Mirrored: '⇄', Turned: '↻', Grown: '⤢', Unlit: '☾', Moved: '↦' };

function entryHtml(diff, n) {
  const mark = CATEGORY_MARK[diff.cat] ?? '•';
  return `<li><b class="jn">${n}</b><span class="jc" title="${diff.cat}">${mark} ${diff.cat}</span><span class="jt">${diff.text}</span></li>`;
}

// Latest finds first, so the newest discovery is always readable.
export function renderJournal(listEl, session) {
  const rows = session.found.slice().reverse().map((f) => entryHtml(session.byId.get(f.id), f.n));
  listEl.innerHTML = rows.join('') || '<li class="jempty">Mend a crack to write its story here.</li>';
}

export function renderPlateJournal(listEl, session) {
  listEl.innerHTML = session.found.map((f) => entryHtml(session.byId.get(f.id), f.n)).join('');
}

export function atlasJournalCount(save, plates) {
  const all = plates.flatMap((p) => p.diffs.map((d) => d.id));
  return { seen: all.filter((id) => save.journal[id]).length, total: all.length };
}

// The crack pool: mended (gold, numbered), open (red), dormant (grey, may still spread).
export function renderCrackPool(el, session) {
  const mended = session.found.map((f) => `<i class="mended">${f.n}</i>`);
  const open = Array.from({ length: session.remaining }, () => '<i class="open">?</i>');
  const dormant = session.mode.spreads ? Array.from({ length: session.spreadsLeft }, () => '<i class="dormant">z</i>') : [];
  const html = `crack pool ${[...mended, ...open, ...dormant].join('')}<span class="legend">${mended.length} mended · ${open.length} open · ${dormant.length} dormant</span>`;
  if (el.dataset.html !== html) { el.innerHTML = html; el.dataset.html = html; }
}
