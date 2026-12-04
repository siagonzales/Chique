// Item actions: favorite, wear and delete
'use strict';

// Favorite or unfavorite an item
async function toggleFav(id) {
  const it = itemById(id);
  if (!it) return;
  it.favorite = !it.favorite;
  await saveItem(it);
  renderWardrobe();
  if (typeof refreshDetail === 'function') refreshDetail(id);
}

// Add a wear to an item (with Undo)
async function wearItem(id) {
  const it = itemById(id);
  if (!it) return;
  const stamp = nowISO();
  it.wears = it.wears || [];
  it.wears.push({ d: stamp, o: null });

  if (!(await saveItem(it))) {
    it.wears.pop();
    return;
  }
  renderWardrobe();
  refreshDetail(id);
  toast(`Worn! ${it.name} · ×${wearCount(it)}`, {
    action: 'Undo',
    onAction: async () => {
      it.wears = it.wears.filter((w) => w.d !== stamp);
      await saveItem(it);
      renderWardrobe();
      refreshDetail(id);
    },
  });
}

// Delete an item and remove it from outfits
async function deleteItem(id) {
  const it = itemById(id);
  if (!it) return;

  // Warn if the item is used in outfits
  const used = itemOutfits(id);
  const note = used.length
    ? `<p>It is used in <b>${used.length}</b> outfit${used.length > 1 ? 's' : ''}. It will be removed from ${used.length > 1 ? 'them' : 'it'}${
        used.some((o) => o.itemIds.length === 1) ? ' (outfits left with no pieces are deleted)' : ''
      }.</p>`
    : '';
  const ok = await confirmDialog({
    title: 'Delete this item?',
    message: `<p><b>${esc(it.name)}</b> and its wear history will be permanently deleted.</p>${note}`,
    confirmText: 'Delete',
    danger: true,
  });
  if (!ok) return;

  // Remove the item from outfits (outfits left empty are deleted)
  const changed = [],
    removed = [];
  state.outfits.forEach((o) => {
    if (!o.itemIds.includes(id)) return;
    o.itemIds = o.itemIds.filter((x) => x !== id);
    (o.itemIds.length ? changed : removed).push(o);
  });

  // Save the changes
  const done = await safely(async () => {
    await dbDel('items', id);
    if (changed.length) await dbPutMany('outfits', changed);
    for (const o of removed) await dbDel('outfits', o.id);
  });
  if (!done) return;
  state.items = state.items.filter((x) => x.id !== id);
  state.outfits = state.outfits.filter((o) => !removed.includes(o));

  sheetStack.filter((s) => s.el.dataset.itemId === id).forEach((s) => s.close());
  renderWardrobe();
  toast('Item deleted');
}
