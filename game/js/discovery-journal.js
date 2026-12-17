// The discovery journal: one authored line per mended crack, never an unfound one.
export const CATEGORY_MARK = { Colour: '◐', Gone: '○', Mirrored: '⇄', Turned: '↻', Grown: '⤢', Unlit: '☾', Moved: '↦', Words: '✎', Count: '#', Changed: '◑', Added: '+' };

function entryHtml(diff, n) {
  const mark = CATEGORY_MARK[diff.cat] ?? '•';
  return `<li><b class="jn">${n}</b><span class="jc" title="${diff.cat}">${mark} ${diff.cat}</span><span class="jt">${diff.text}</span></li>`;
}

// Latest four finds first, so the newest discovery is always readable.
export function renderJournal(listEl, session) {
  const rows = session.found.slice(-4).reverse().map((f) => entryHtml(session.byId.get(f.id), f.n));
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

// The kinds of change hidden in this plate's pool, each ticked once per mended crack of that kind.
export function renderKinds(el, session) {
  const kinds = [...new Set(session.plate.diffs.map((d) => d.cat))];
  const chips = kinds.map((cat) => {
    const n = session.found.filter((f) => session.byId.get(f.id).cat === cat).length;
    return `<span class="kind ${n ? 'got' : ''}">${CATEGORY_MARK[cat] ?? '•'} ${cat}${n ? ` <b>${'✓'.repeat(n)}</b>` : ''}</span>`;
  }).join('');
  const html = `<span class="kinds-lbl">Kinds hidden here</span>${chips}`;
  if (el.dataset.html !== html) { el.innerHTML = html; el.dataset.html = html; }
}
