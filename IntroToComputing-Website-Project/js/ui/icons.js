// Icons
'use strict';

// Icon drawings (SVG paths)
const ICONS = {
  heart:
    '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.2l7.8-7.7 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  edit: '<path d="M17 3a2.8 2.8 0 0 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/>',
  check: '<path d="M20 6L9 17l-5-5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  wardrobe:
    '<path d="M12 7.5a2.5 2.5 0 1 0-2.5-2.5M12 7.5v2L3.3 15.6A1.6 1.6 0 0 0 4.2 18.5h15.6a1.6 1.6 0 0 0 .9-2.9L12 9.5"/>',
  outfits:
    '<path d="M20.4 7.2L16 3l-2 1.5a2.8 2.8 0 0 1-4 0L8 3 3.6 7.2l2.4 3.2L8 9.5V21h8V9.5l2 .9z"/>',
  stats: '<path d="M18 20V10M12 20V4M6 20v-6"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  shuffle: '<path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  unlock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.5-2"/>',
  x: '<path d="M18 6L6 18M6 6l12 12"/>',
  chevron: '<path d="M9 18l6-6-6-6"/>',
  back: '<path d="M15 18l-6-6 6-6"/>',
  camera:
    '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
  image:
    '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  drop: '<path d="M12 2.7l5.7 5.6a8 8 0 1 1-11.4 0z"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  palette:
    '<circle cx="13.5" cy="6.5" r="1"/><circle cx="17.5" cy="10.5" r="1"/><circle cx="8.5" cy="7.5" r="1"/><circle cx="6.5" cy="12.5" r="1"/><path d="M12 2a10 10 0 0 0 0 20c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.3A4.7 4.7 0 0 0 22 11c0-5-4.5-9-10-9z"/>',
  database:
    '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.7-4 3-9 3s-9-1.3-9-3M3 5v14c0 1.7 4 3 9 3s9-1.3 9-3V5"/>',
  sparkle:
    '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
  warn: '<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01"/>',
};

// Build an icon (SVG) by name
function icon(name, size = 20, cls = '') {
  return `<svg class="ico ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name] || ''}</svg>`;
}

// Simple clothing shapes used when an item has no photo
const GARMENT_SHAPES = {
  top: '<path d="M30 14 L9 29 L19 43 L29 37 L29 88 L71 88 L71 37 L81 43 L91 29 L70 14 Q50 27 30 14Z"/>',
  bottom: '<path d="M27 10 H73 L79 91 H56 L50 40 L44 91 H21 Z"/>',
  outerwear:
    '<path d="M36 10 L10 26 L8 72 L22 75 L28 46 L28 92 L72 92 L72 46 L78 75 L92 72 L90 26 L64 10 L50 28 Z"/><path d="M50 28 V92" fill="none"/>',
  shoes:
    '<path d="M8 66 V48 Q8 44 12 44 H26 Q32 44 36 38 L40 33 Q42 31 45 32 L54 37 Q62 41 72 43 Q90 46 93 58 V67 Q93 73 87 73 H14 Q8 73 8 67 Z"/><path d="M8 63 H93M44 36 L50 42M50 39 L56 45" fill="none"/>',
  accessories:
    '<path d="M22 42 H78 L84 90 H16 Z"/><path d="M36 42 Q36 14 50 14 Q64 14 64 42" fill="none"/>',
};

// Cache so the same picture is not rebuilt
const _garmentCache = new Map();
// Picture for an item without a photo
function garmentSVG(category, color) {
  const key = category + color;
  if (_garmentCache.has(key)) return _garmentCache.get(key);
  const c = color || '#cccccc';
  const stroke = shade(c, -0.3);
  const shape = GARMENT_SHAPES[category] || GARMENT_SHAPES.top;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><g fill="${c}" stroke="${stroke}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">${shape}</g></svg>`;
  const uri = 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  _garmentCache.set(key, uri);
  return uri;
}

// Item photo, or the drawn shape if there is no photo
const itemImg = (item) => item.image || garmentSVG(item.category, item.color);
