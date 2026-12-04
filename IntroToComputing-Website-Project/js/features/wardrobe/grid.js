// Item cards
'use strict';

// HTML for one item card
function cardHTML(it) {
  const wc = wearCount(it),
    lw = lastWorn(it);
  return `
  <article class="card" data-id="${it.id}">
    <div class="media">
      <button type="button" class="thumb" data-action="open" aria-label="Open ${esc(it.name)}">
        <img src="${itemImg(it)}" alt="${esc(it.name)}" loading="lazy" decoding="async"></button>
      <button type="button" class="fav ${it.favorite ? 'on' : ''}" data-action="fav" aria-pressed="${!!it.favorite}" aria-label="${it.favorite ? 'Remove from' : 'Add to'} favorites">${icon('heart', 18)}</button>
      <span class="badge" title="Times worn">${wc ? '×' + wc : 'New'}</span>
    </div>
    <div class="meta">
      <h3><button type="button" class="linklike" data-action="open">${esc(it.name)}</button></h3>
      <p class="sub"><span class="dot" style="background:${it.color}"></span>${esc(catLabel(it.category, false))} · ${lw ? 'worn ' + esc(relDate(lw)) : 'never worn'}</p>
      <div class="card-actions">
        <button type="button" class="btn small primary" data-action="wore" aria-label="Mark ${esc(it.name)} as worn">${icon('check', 16)}<span>Wore it</span></button>
        <button type="button" class="icon-btn" data-action="edit" aria-label="Edit ${esc(it.name)}">${icon('edit', 17)}</button>
        <button type="button" class="icon-btn danger" data-action="delete" aria-label="Delete ${esc(it.name)}">${icon('trash', 17)}</button>
      </div>
    </div>
  </article>`;
}

// Draw the wardrobe screen
function renderWardrobe() {
  syncControls();
  const grid = $('#item-grid');
  const list = visibleItems();

  // Grid or list layout and card size
  grid.className = 'item-grid ' + (wf.view === 'list' ? 'list' : 'grid');
  grid.style.setProperty('--card-min', wf.density + 'px');

  grid.dataset.size =
    wf.view === 'grid' ? (wf.density < 130 ? 's' : wf.density < 190 ? 'm' : 'l') : 'list';
  grid.innerHTML = list.map(cardHTML).join('');

  // Empty and no-result messages
  const total = state.items.length;
  const empty = $('#wardrobe-empty');
  empty.hidden = list.length > 0;
  if (!list.length) {
    empty.innerHTML = total
      ? `<div class="empty-ico">${icon('search', 34)}</div><h2>Nothing matches</h2><p>Try a different word or clear some filters.</p><button class="btn" data-clear>Clear filters</button>`
      : `<div class="empty-ico">${icon('wardrobe', 38)}</div><h2>Your wardrobe is empty</h2><p>Add your first piece with the + button. Photos stay on this device.</p>
         <div class="empty-actions"><button class="btn primary" data-add>${icon('plus', 18)} Add an item</button></div>`;
  }
  // Result count
  $('#result-count').textContent = total
    ? `${list.length} of ${total} piece${total === 1 ? '' : 's'}${activeFilterCount() || wf.q ? ' · filtered' : ''}`
    : '';
}
