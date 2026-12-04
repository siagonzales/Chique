// Wardrobe filters and sorting
'use strict';

// Filter and view state
const wf = {
  q: '',
  cats: new Set(),
  colors: new Set(),
  seasons: new Set(),
  occasions: new Set(),
  fav: false,
  never: false,
  sort: 'newest',
  view: 'grid',
  density: 160,
};

// Draw the filter chips
function renderFilterControls() {
  $('#quick-chips').innerHTML =
    chipHTML({ label: '♥ Favorites', value: 'fav', group: 'fav' }) +
    chipHTML({ label: 'Never worn', value: 'never', group: 'never' }) +
    CATEGORIES.map((c) => chipHTML({ label: c.label, value: c.id, group: 'cats' })).join('') +
    `<button type="button" class="chip chip-clear" data-clear>Clear all filters</button>`;

  $('#filter-panel').innerHTML = `
    <div class="fgroup"><h3>Color</h3><div class="chips">${COLOR_NAMES.map((c) =>
      chipHTML({ label: c.name, value: c.name, group: 'colors', swatch: c.hex }),
    ).join('')}</div></div>
    <div class="fgroup"><h3>Season</h3><div class="chips">${SEASONS.map((s) =>
      chipHTML({ label: cap(s), value: s, group: 'seasons' }),
    ).join('')}</div></div>
    <div class="fgroup"><h3>Occasion</h3><div class="chips">${OCCASIONS.map((o) =>
      chipHTML({ label: cap(o), value: o, group: 'occasions' }),
    ).join('')}</div></div>`;
}

// Number of active filters
function activeFilterCount() {
  return (
    wf.cats.size +
    wf.colors.size +
    wf.seasons.size +
    wf.occasions.size +
    (wf.fav ? 1 : 0) +
    (wf.never ? 1 : 0)
  );
}

// Make the controls match the state
function syncControls() {
  const root = $('#view-wardrobe');
  $$('.chip[data-group]', root).forEach((c) => {
    const g = c.dataset.group,
      v = c.dataset.val;
    const on = g === 'fav' ? wf.fav : g === 'never' ? wf.never : wf[g].has(v);
    c.setAttribute('aria-pressed', String(on));
  });
  const n = wf.colors.size + wf.seasons.size + wf.occasions.size;
  const badge = $('#filter-count');
  badge.hidden = !n;
  badge.textContent = n;
  $('#sort').value = wf.sort;
  $('#view-grid').setAttribute('aria-pressed', String(wf.view === 'grid'));
  $('#view-list').setAttribute('aria-pressed', String(wf.view === 'list'));
  $('#density-wrap').hidden = wf.view !== 'grid';
  $('#density').value = wf.density;
}

// Items that match the filters, sorted
function visibleItems() {
  const q = wf.q.trim().toLowerCase();
  const list = state.items.filter((it) => {
    if (q && !it.name.toLowerCase().includes(q)) return false;
    if (wf.cats.size && !wf.cats.has(it.category)) return false;
    if (wf.colors.size && !wf.colors.has(colorName(it.color))) return false;
    if (wf.seasons.size && !it.seasons.some((s) => wf.seasons.has(s))) return false;
    if (wf.occasions.size && !it.occasions.some((o) => wf.occasions.has(o))) return false;
    if (wf.fav && !it.favorite) return false;
    if (wf.never && wearCount(it) > 0) return false;
    return true;
  });

  // Sort options
  const cmp = {
    newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
    most: (a, b) =>
      wearCount(b) - wearCount(a) || (lastWorn(b) || '').localeCompare(lastWorn(a) || ''),
    least: (a, b) => wearCount(a) - wearCount(b) || a.createdAt.localeCompare(b.createdAt),
    az: (a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }),
  }[wf.sort];
  return list.sort(cmp);
}
