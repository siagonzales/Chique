// Item detail sheet
'use strict';

// HTML for the detail sheet
function detailHTML(it) {
  const wears = (it.wears || []).slice().sort((a, b) => b.d.localeCompare(a.d));

  // Show only the 8 latest wears
  const shown = wears.slice(0, 8);
  const outs = itemOutfits(it.id);
  const lw = lastWorn(it);
  return `
  <header class="sheet-head"><h2 class="clip">${esc(it.name)}</h2>
    <button type="button" class="icon-btn" data-close aria-label="Close">${icon('x', 20)}</button></header>
  <div class="sheet-body detail">
    <div class="detail-img"><img src="${itemImg(it)}" alt="${esc(it.name)}">
      <button type="button" class="fav big ${it.favorite ? 'on' : ''}" data-d="fav" aria-pressed="${!!it.favorite}" aria-label="Toggle favorite">${icon('heart', 22)}</button></div>
    <div class="tags">
      <span class="tag">${esc(catLabel(it.category, false))}</span>
      <span class="tag"><i class="dot" style="background:${it.color}"></i>${esc(colorName(it.color))}</span>
      ${it.seasons.map((s) => `<span class="tag soft">${esc(cap(s))}</span>`).join('')}
      ${it.occasions.map((o) => `<span class="tag soft2">${esc(cap(o))}</span>`).join('')}
    </div>
    <div class="minis">
      <div><b>${wearCount(it)}</b><span>Times worn</span></div>
      <div><b>${lw ? esc(relDate(lw)) : '—'}</b><span>Last worn</span></div>
      <div><b>${esc(fmtDate(it.createdAt))}</b><span>Added</span></div>
    </div>
    <h3 class="h3">${icon('clock', 16)} Wear history</h3>
    ${
      shown.length
        ? `<ul class="plain">${shown
            .map((w) => {
              const o = w.o ? outfitById(w.o) : null;
              return `<li><span>${esc(fmtDate(w.d))}${o ? ` · <em>${esc(o.name)}</em>` : ''}</span>
            <button type="button" class="linklike muted" data-d="unwear" data-stamp="${esc(w.d)}" aria-label="Remove this entry">Remove</button></li>`;
            })
            .join(
              '',
            )}</ul>${wears.length > shown.length ? `<p class="muted small">+ ${wears.length - shown.length} earlier</p>` : ''}`
        : `<p class="muted">Not worn yet. Tap “Wore it” the next time you put it on.</p>`
    }
    <h3 class="h3">${icon('outfits', 16)} In outfits</h3>
    ${
      outs.length
        ? `<ul class="plain outs">${outs.map((o) => `<li>${collageHTML(o.itemIds.map(itemById).filter(Boolean), 'mini')}<span><b>${esc(o.name)}</b><small class="muted">${esc(o.occasions.map(cap).join(', ') || 'No occasion')}</small></span></li>`).join('')}</ul>`
        : `<p class="muted">Not part of any saved outfit yet.</p>`
    }
  </div>
  <footer class="sheet-foot">
    <button type="button" class="btn primary" data-d="wore">${icon('check', 18)} Wore it</button>
    <button type="button" class="btn" data-d="edit">${icon('edit', 18)} Edit</button>
    <button type="button" class="btn danger-ghost" data-d="delete">${icon('trash', 18)} Delete</button>
  </footer>`;
}

// Open the detail sheet for an item
function openItemDetail(id) {
  const it = itemById(id);
  if (!it) return;
  const s = openSheet(detailHTML(it), { className: 'tall', title: it.name });
  s.el.dataset.itemId = id;
  // Buttons inside the sheet
  s.el.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-d]');
    if (!b) return;
    const a = b.dataset.d;
    if (a === 'fav') toggleFav(id);
    else if (a === 'wore') wearItem(id);
    else if (a === 'edit') {
      s.close();
      openItemForm(id);
    } else if (a === 'delete') deleteItem(id);
    else if (a === 'unwear') {
      const cur = itemById(id);
      const i = cur.wears.findIndex((w) => w.d === b.dataset.stamp);
      if (i >= 0) {
        cur.wears.splice(i, 1);
        await saveItem(cur);
        renderWardrobe();
        refreshDetail(id);
      }
    }
  });
}

// Redraw the open detail sheet (keeps the scroll position)
function refreshDetail(id) {
  const s = sheetStack.find((x) => x.el.dataset.itemId === id);
  const it = itemById(id);
  if (!s || !it) return;
  const body = $('.sheet-body', s.el),
    top = body ? body.scrollTop : 0;
  s.el.innerHTML = detailHTML(it);
  const nb = $('.sheet-body', s.el);
  if (nb) nb.scrollTop = top;
}
