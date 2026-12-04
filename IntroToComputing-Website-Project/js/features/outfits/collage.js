// Photo collage for outfits
'use strict';

// Build the collage HTML (shows up to 6 photos)
function collageHTML(items, size = '') {
  const shown = items.slice(0, 6);
  const extra = items.length - shown.length;
  if (!shown.length)
    return `<div class="collage ${size} empty-c" data-n="0">${icon('outfits', 28)}</div>`;
  return `<div class="collage ${size}" data-n="${shown.length}">${shown
    .map(
      (it, i) =>
        `<img src="${itemImg(it)}" alt="${esc(it.name)}" loading="lazy" decoding="async">${i === 5 && extra > 0 ? `<span class="more">+${extra}</span>` : ''}`,
    )
    .join('')}</div>`;
}
