// Outfits screen: filters and cards
'use strict';

// Outfit filter state
const of = { occasions: new Set(), seasons: new Set(), fav: false };

// Draw the filter chips
function renderOutfitFilters() {
  $('#outfit-chips').innerHTML =
    chipHTML({ label: '♥ Favorites', value: 'fav', group: 'ofav' }) +
    OCCASIONS.map((o) => chipHTML({ label: cap(o), value: o, group: 'oocc' })).join('') +
    SEASONS.map((s) => chipHTML({ label: cap(s), value: s, group: 'oseason' })).join('');
}

// Outfits that match the filters (newest first)
function visibleOutfits() {
  return state.outfits
    .filter((o) => {
      if (of.fav && !o.favorite) return false;
      if (of.occasions.size && !o.occasions.some((x) => of.occasions.has(x))) return false;
      if (of.seasons.size && !o.seasons.some((x) => of.seasons.has(x))) return false;
      return true;
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

// HTML for one outfit card
function outfitCardHTML(o) {
  const items = o.itemIds.map(itemById).filter(Boolean);
  const lw = lastWorn(o),
    wc = wearCount(o);
  return `
  <article class="ocard" data-id="${o.id}">
    <div class="collage-wrap">${collageHTML(items)}
      <button type="button" class="fav ${o.favorite ? 'on' : ''}" data-oaction="fav" aria-pressed="${!!o.favorite}" aria-label="${o.favorite ? 'Remove from' : 'Add to'} favorites">${icon('heart', 18)}</button></div>
    <div class="meta">
      <h3>${esc(o.name)}</h3>
      <div class="tags small">${o.occasions.map((x) => `<span class="tag soft2">${esc(cap(x))}</span>`).join('')}${o.seasons.map((x) => `<span class="tag soft">${esc(cap(x))}</span>`).join('')}</div>
      <p class="sub">${items.length} piece${items.length === 1 ? '' : 's'} · worn ×${wc}${lw ? ' · last ' + esc(relDate(lw)) : ''}</p>
      <div class="card-actions">
        <button type="button" class="btn small primary" data-oaction="wear">${icon('check', 16)}<span>Wear today</span></button>
        <button type="button" class="icon-btn" data-oaction="edit" aria-label="Edit ${esc(o.name)}">${icon('edit', 17)}</button>
        <button type="button" class="icon-btn danger" data-oaction="delete" aria-label="Delete ${esc(o.name)}">${icon('trash', 17)}</button>
      </div>
    </div>
  </article>`;
}

// Draw the outfits screen
function renderOutfits() {
  $$('#outfit-chips .chip').forEach((c) => {
    const g = c.dataset.group,
      v = c.dataset.val;
    c.setAttribute(
      'aria-pressed',
      String(g === 'ofav' ? of.fav : g === 'oocc' ? of.occasions.has(v) : of.seasons.has(v)),
    );
  });
  const list = visibleOutfits();
  $('#outfit-grid').innerHTML = list.map(outfitCardHTML).join('');
  const empty = $('#outfit-empty');
  empty.hidden = list.length > 0;
  // Empty message
  if (!list.length) {
    empty.innerHTML = state.outfits.length
      ? `<div class="empty-ico">${icon('search', 34)}</div><h2>No outfits match</h2><p>Try clearing the filters.</p><button class="btn" data-oclear>Clear filters</button>`
      : `<div class="empty-ico">${icon('outfits', 38)}</div><h2>No saved outfits yet</h2>
         <p>${state.items.length ? 'Mix pieces from your wardrobe into a look.' : 'Add a few pieces to your wardrobe first, then build outfits here.'}</p>
         ${state.items.length ? `<button class="btn primary" data-onew>${icon('plus', 18)} Create outfit</button>` : `<button class="btn primary" data-goto="wardrobe">Go to wardrobe</button>`}`;
  }
  $('#outfit-count').textContent = state.outfits.length
    ? `${list.length} of ${state.outfits.length} outfit${state.outfits.length === 1 ? '' : 's'}`
    : '';
}
