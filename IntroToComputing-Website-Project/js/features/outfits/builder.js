// Outfit builder sheet
'use strict';

// Same set of items gives the same key (used to find duplicates)
const comboKey = (ids) => ids.slice().sort().join('|');

// Open the builder to create or edit an outfit
function openOutfitBuilder(outfitId) {
  const editing = outfitId ? outfitById(outfitId) : null;
  // Builder state: chosen items per category, locks and tags
  const b = {
    slots: Object.fromEntries(CATEGORIES.map((c) => [c.id, []])),
    locks: {},
    occasions: new Set(editing ? editing.occasions : []),
    seasons: new Set(editing ? editing.seasons : []),
  };

  // Fill the slots when editing
  if (editing)
    editing.itemIds.forEach((id) => {
      const it = itemById(id);
      if (it) b.slots[it.category].push(id);
    });

  // Build the sheet
  const s = openSheet(
    `<form class="form" novalidate>
      <header class="sheet-head"><h2>${editing ? 'Edit outfit' : 'New outfit'}</h2>
        <button type="button" class="icon-btn" data-close aria-label="Close">${icon('x', 20)}</button></header>
      <div class="sheet-body">
        <div class="builder-top">
          <div id="b-preview" class="b-preview" aria-live="polite"></div>
          <button type="button" class="btn" id="b-shuffle">${icon('shuffle', 18)} Shuffle</button>
          <p class="hint">Tap a slot to choose pieces. Lock a slot ${icon('lock', 13)} to keep it when you shuffle.</p>
        </div>
        <div id="b-slots" class="slots"></div>
        <div class="field"><label class="label" for="b-name">Outfit name</label>
          <input class="input" id="b-name" maxlength="50" placeholder="e.g. Friday brunch" autocomplete="off" value="${esc(editing ? editing.name : '')}"></div>
        <div class="field"><span class="label">Occasion</span><div class="chips" id="b-occ"></div></div>
        <div class="field"><span class="label">Season</span><div class="chips" id="b-season"></div></div>
        <div id="b-dup" class="warn" hidden></div>
        <p class="error" id="b-err" hidden></p>
      </div>
      <footer class="sheet-foot"><button type="button" class="btn ghost" data-close>Cancel</button>
        <button type="submit" class="btn primary">${editing ? 'Save changes' : 'Save outfit'}</button></footer>
    </form>`,
    { className: 'tall', title: editing ? 'Edit outfit' : 'New outfit' },
  );
  const el = s.el;

  // All chosen item ids
  const selectedIds = () => CATEGORIES.flatMap((c) => b.slots[c.id]);

  // Draw the occasion and season chips
  function renderTags() {
    $('#b-occ', el).innerHTML = OCCASIONS.map((o) =>
      chipHTML({ label: cap(o), value: o, group: 'bocc', pressed: b.occasions.has(o) }),
    ).join('');
    $('#b-season', el).innerHTML = SEASONS.map((x) =>
      chipHTML({ label: cap(x), value: x, group: 'bseason', pressed: b.seasons.has(x) }),
    ).join('');
  }

  // Draw the collage preview
  function renderPreview() {
    const items = selectedIds().map(itemById).filter(Boolean);
    $('#b-preview', el).innerHTML =
      collageHTML(items, 'big') +
      `<p class="muted small center">${items.length} piece${items.length === 1 ? '' : 's'}</p>`;
  }

  // Draw the category slots
  function renderSlots() {
    $('#b-slots', el).innerHTML = CATEGORIES.map((c) => {
      const items = b.slots[c.id].map(itemById).filter(Boolean);
      const locked = !!b.locks[c.id];
      return `<div class="slot ${locked ? 'locked' : ''}" data-cat="${c.id}">
        <div class="slot-head">
          <button type="button" class="slot-title" data-act="pick">${esc(c.one)}<small>${items.length ? items.length + ' selected' : 'tap to choose'}</small></button>
          <button type="button" class="icon-btn" data-act="lock" aria-pressed="${locked}" aria-label="${locked ? 'Unlock' : 'Lock'} ${esc(c.one)} for shuffle">${icon(locked ? 'lock' : 'unlock', 18)}</button>
        </div>
        <div class="slot-items">
          ${items.map((it) => `<span class="slot-chip"><img src="${itemImg(it)}" alt=""><span>${esc(it.name)}</span><button type="button" data-act="remove" data-id="${it.id}" aria-label="Remove ${esc(it.name)}">${icon('x', 14)}</button></span>`).join('')}
          <button type="button" class="slot-add" data-act="pick" aria-label="Add ${esc(c.one)}">${icon('plus', 18)}</button>
        </div>
      </div>`;
    }).join('');
  }

  // Find a saved outfit with the same pieces
  function findDuplicate() {
    const ids = selectedIds();
    if (!ids.length) return null;
    const key = comboKey(ids);
    return (
      state.outfits.find((o) => (!editing || o.id !== editing.id) && comboKey(o.itemIds) === key) ||
      null
    );
  }

  // Show a warning if it is a duplicate
  function renderDup() {
    const d = findDuplicate(),
      box = $('#b-dup', el);
    box.hidden = !d;
    if (d)
      box.innerHTML = `${icon('warn', 18)} <span>This exact combination is already saved as <b>${esc(d.name)}</b>.</span>`;
  }

  // Redraw everything
  const refresh = () => {
    renderPreview();
    renderSlots();
    renderDup();
  };

  // Open the picker for one category
  function pickFor(catId) {
    const pool = state.items.filter((i) => i.category === catId);
    const sel = new Set(b.slots[catId]);
    const label = catLabel(catId).toLowerCase();
    const p = openSheet(
      `<header class="sheet-head"><h2>Choose ${esc(label)}</h2><button type="button" class="icon-btn" data-close aria-label="Close">${icon('x', 20)}</button></header>
       <div class="sheet-body">
         ${
           pool.length
             ? `<label class="search small"><span class="sr">Search</span>${icon('search', 18)}<input id="pk-q" type="search" placeholder="Search ${esc(label)}…" autocomplete="off"></label>
         <div class="pick-grid" id="pk-grid"></div>`
             : `<div class="empty small"><p>You have no ${esc(label)} yet.</p><p class="muted">Add some from the Wardrobe tab, then come back.</p></div>`
         }
       </div>
       <footer class="sheet-foot"><button type="button" class="btn primary wide" id="pk-done"></button></footer>`,
      { className: 'tall picker', title: 'Choose ' + label },
    );
    const grid = $('#pk-grid', p.el),
      doneBtn = $('#pk-done', p.el);

    // Draw the pick grid (with search)
    const draw = () => {
      const q = ($('#pk-q', p.el) || { value: '' }).value.trim().toLowerCase();
      if (grid)
        grid.innerHTML = pool
          .filter((i) => !q || i.name.toLowerCase().includes(q))
          .map(
            (it) =>
              `<button type="button" class="pick" data-id="${it.id}" aria-pressed="${sel.has(it.id)}"><img src="${itemImg(it)}" alt="" loading="lazy"><span>${esc(it.name)}</span><i class="tick">${icon('check', 14)}</i></button>`,
          )
          .join('');
      doneBtn.textContent = sel.size ? `Done · ${sel.size} selected` : 'Done';
    };
    draw();

    // Select or unselect an item
    p.el.addEventListener('click', (e) => {
      const pk = e.target.closest('.pick');
      if (pk) {
        sel.has(pk.dataset.id) ? sel.delete(pk.dataset.id) : sel.add(pk.dataset.id);
        pk.setAttribute('aria-pressed', String(sel.has(pk.dataset.id)));
        doneBtn.textContent = sel.size ? `Done · ${sel.size} selected` : 'Done';
      }
    });
    const q = $('#pk-q', p.el);
    if (q) q.addEventListener('input', draw);

    // Save the choice and close the picker
    doneBtn.addEventListener('click', () => {
      b.slots[catId] = pool.filter((i) => sel.has(i.id)).map((i) => i.id);
      p.close();
      refresh();
    });
  }

  // Pick random items (locked slots stay)
  function shuffle() {
    // Chance that each category gets an item
    const chance = { top: 1, bottom: 1, shoes: 1, outerwear: 0.5, accessories: 0.6 };

    const pickRandom = () => {
      CATEGORIES.forEach((c) => {
        if (b.locks[c.id]) return;
        const pool = state.items.filter((i) => i.category === c.id);
        b.slots[c.id] =
          pool.length && Math.random() < chance[c.id]
            ? [pool[Math.floor(Math.random() * pool.length)].id]
            : [];
      });
    };

    // Try a few times to avoid a duplicate
    for (let t = 0; t < 8; t++) {
      pickRandom();
      if (!findDuplicate()) break;
    }
    if (!selectedIds().length) toast('Nothing to shuffle yet — add some items first.');
    refresh();
  }

  // Clicks inside the builder
  el.addEventListener('click', (e) => {
    const chip = e.target.closest('.chip[data-group]');
    if (chip) {
      const set = chip.dataset.group === 'bocc' ? b.occasions : b.seasons,
        v = chip.dataset.val;
      set.has(v) ? set.delete(v) : set.add(v);
      chip.setAttribute('aria-pressed', String(set.has(v)));
      return;
    }
    if (e.target.closest('#b-shuffle')) {
      shuffle();
      return;
    }
    const act = e.target.closest('[data-act]');
    if (!act) return;
    const cat = act.closest('.slot') && act.closest('.slot').dataset.cat;
    if (act.dataset.act === 'pick') pickFor(cat);
    else if (act.dataset.act === 'lock') {
      b.locks[cat] = !b.locks[cat];
      renderSlots();
    } else if (act.dataset.act === 'remove') {
      b.slots[cat] = b.slots[cat].filter((x) => x !== act.dataset.id);
      refresh();
    }
  });

  // Save the outfit
  $('form', el).addEventListener('submit', async (e) => {
    e.preventDefault();
    const ids = selectedIds();
    const err = $('#b-err', el);
    if (!ids.length) {
      err.hidden = false;
      err.textContent = 'Pick at least one piece for this outfit.';
      return;
    }
    err.hidden = true;
    // Ask before saving a duplicate
    const dup = findDuplicate();
    if (dup) {
      const go = await confirmDialog({
        title: 'Save a duplicate?',
        message: `<p>You already saved this combination as <b>${esc(dup.name)}</b>. Save it again anyway?</p>`,
        confirmText: 'Save anyway',
      });
      if (!go) return;
    }

    // Save the outfit (default name if left empty)
    const name =
      $('#b-name', el).value.trim() || `Outfit ${state.outfits.length + (editing ? 0 : 1)}`;
    const base = { name, itemIds: ids, occasions: [...b.occasions], seasons: [...b.seasons] };
    const o = editing
      ? Object.assign(editing, base)
      : { id: uid(), ...base, favorite: false, wears: [], createdAt: nowISO() };
    if (!(await saveOutfit(o))) return;
    if (!editing) state.outfits.push(o);
    s.close();
    renderOutfits();
    toast(editing ? 'Outfit updated' : 'Outfit saved');
  });

  // First draw
  renderTags();
  refresh();
}
