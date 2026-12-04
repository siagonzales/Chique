// Storage usage
'use strict';

// Estimate how much space the wardrobe uses
function appDataBytes() {
  let n = 0;
  state.items.forEach((i) => {
    n += (i.image || '').length * 0.75 + 400;
  });
  state.outfits.forEach(() => {
    n += 300;
  });
  return Math.round(n);
}

// Draw the storage bar
async function updateStorage() {
  const mine = appDataBytes();
  let usage = null,
    quota = null;
  try {
    if (navigator.storage && navigator.storage.estimate) {
      const e = await navigator.storage.estimate();
      usage = e.usage;
      quota = e.quota;
    }
  } catch (e) {
    /* ignore */
  }
  const box = $('#storage-box');
  if (!box) return;
  const pct = quota ? Math.max(0.5, (mine / quota) * 100) : 0;
  box.innerHTML = `
    <div class="meter" role="progressbar" aria-label="Storage used by Chique" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct.toFixed(1)}"><i style="width:${Math.min(100, pct)}%"></i></div>
    <p><b>${fmtBytes(mine)}</b> used by your wardrobe${quota ? ` · about ${fmtBytes(quota)} available to this browser` : ''}</p>
    <p class="muted small">${state.items.length} item${state.items.length === 1 ? '' : 's'}, ${state.outfits.length} outfit${state.outfits.length === 1 ? '' : 's'}${state.items.filter((i) => i.image).length ? `, ${state.items.filter((i) => i.image).length} photo${state.items.filter((i) => i.image).length === 1 ? '' : 's'}` : ''}. Photos are compressed to save space.</p>`;
}
