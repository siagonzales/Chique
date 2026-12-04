// Outfit actions: wear, delete and click handling
'use strict';

// Mark an outfit as worn today (adds a wear to each piece)
async function wearOutfit(id) {
  const o = outfitById(id);
  if (!o) return;
  // One timestamp is used so Undo can find these wears
  const stamp = nowISO();
  const worn = o.itemIds.map(itemById).filter(Boolean);
  worn.forEach((it) => {
    it.wears = it.wears || [];
    it.wears.push({ d: stamp, o: id });
  });
  o.wears = o.wears || [];
  o.wears.push({ d: stamp });

  const ok = await safely(async () => {
    await dbPutMany('items', worn);
    await dbPut('outfits', o);
  });
  if (!ok) return;
  renderOutfits();
  // Show a message with an Undo button
  toast(`Wearing “${o.name}” today · +1 on ${worn.length} piece${worn.length === 1 ? '' : 's'}`, {
    action: 'Undo',
    onAction: async () => {
      worn.forEach((it) => {
        it.wears = it.wears.filter((w) => w.d !== stamp);
      });
      o.wears = o.wears.filter((w) => w.d !== stamp);
      await safely(async () => {
        await dbPutMany('items', worn);
        await dbPut('outfits', o);
      });
      renderOutfits();
      renderWardrobe();
    },
  });
}

// Ask first, then delete an outfit
async function deleteOutfit(id) {
  const o = outfitById(id);
  if (!o) return;
  const ok = await confirmDialog({
    title: 'Delete this outfit?',
    message: `<p><b>${esc(o.name)}</b> will be deleted. The pieces stay in your wardrobe and keep their wear counts.</p>`,
    confirmText: 'Delete',
    danger: true,
  });
  if (!ok) return;
  if (!(await safely(() => dbDel('outfits', id)))) return;
  state.outfits = state.outfits.filter((x) => x.id !== id);
  renderOutfits();
  toast('Outfit deleted');
}

// Click handling for the outfits screen
function bindOutfits() {
  const root = $('#view-outfits');
  root.addEventListener('click', async (e) => {
    // Filter chips
    const chip = e.target.closest('.chip[data-group]');
    if (chip) {
      const g = chip.dataset.group,
        v = chip.dataset.val;
      if (g === 'ofav') of.fav = !of.fav;
      else if (g === 'oocc') of.occasions.has(v) ? of.occasions.delete(v) : of.occasions.add(v);
      else of.seasons.has(v) ? of.seasons.delete(v) : of.seasons.add(v);
      renderOutfits();
      return;
    }
    // Clear filters, new outfit and go-to buttons
    if (e.target.closest('[data-oclear]')) {
      of.fav = false;
      of.occasions.clear();
      of.seasons.clear();
      renderOutfits();
      return;
    }
    if (e.target.closest('[data-onew]')) {
      startOutfitBuilder();
      return;
    }
    const goto = e.target.closest('[data-goto]');
    if (goto) {
      location.hash = goto.dataset.goto;
      return;
    }
    // Buttons inside an outfit card
    const card = e.target.closest('.ocard'),
      act = e.target.closest('[data-oaction]');
    if (!card || !act) return;
    const id = card.dataset.id,
      a = act.dataset.oaction;
    if (a === 'wear') wearOutfit(id);
    else if (a === 'delete') deleteOutfit(id);
    else if (a === 'edit') openOutfitBuilder(id);
    else if (a === 'fav') {
      const o = outfitById(id);
      o.favorite = !o.favorite;
      await saveOutfit(o);
      renderOutfits();
    }
  });
  $('#new-outfit').addEventListener('click', startOutfitBuilder);
}

// Open the builder (needs at least one item)
function startOutfitBuilder() {
  if (!state.items.length) {
    toast('Add some items to your wardrobe first.');
    return;
  }
  openOutfitBuilder();
}
