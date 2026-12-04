// Chip buttons
'use strict';

// HTML for one chip (swatch adds a color circle)
function chipHTML({ label, value, group, pressed = false, swatch = '', extra = '' }) {
  const sw = swatch ? ` sw" style="--sw:${swatch}` : '';
  return `<button type="button" class="chip${sw}" data-group="${esc(group)}" data-val="${esc(value)}" aria-pressed="${pressed}" ${extra}>${esc(label)}</button>`;
}
