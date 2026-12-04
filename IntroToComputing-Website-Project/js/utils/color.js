// Color helpers
'use strict';

// Hex to [r, g, b]
function hexToRgb(hex) {
  let h = String(hex).replace('#', '');
  if (h.length === 3)
    h = h
      .split('')
      .map((c) => c + c)
      .join('');
  const n = parseInt(h, 16) || 0;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

// [r, g, b] to hex
const rgbToHex = (r, g, b) =>
  '#' +
  [r, g, b]
    .map((v) =>
      Math.max(0, Math.min(255, Math.round(v)))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');
// [r, g, b] to [hue, saturation, lightness]
function rgbToHsl(r, g, b) {
  r /= 255;
  g /= 255;
  b /= 255;
  const mx = Math.max(r, g, b),
    mn = Math.min(r, g, b),
    d = mx - mn;
  const l = (mx + mn) / 2;
  let h = 0,
    s = 0;
  if (d) {
    s = d / (1 - Math.abs(2 * l - 1));
    if (mx === r) h = ((g - b) / d) % 6;
    else if (mx === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return [h, s, l];
}

// [hue, saturation, lightness] to [r, g, b]
function hslToRgb(h, s, l) {
  h = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0,
    g = 0,
    b = 0;
  if (h < 60) {
    r = c;
    g = x;
  } else if (h < 120) {
    r = x;
    g = c;
  } else if (h < 180) {
    g = c;
    b = x;
  } else if (h < 240) {
    g = x;
    b = c;
  } else if (h < 300) {
    r = x;
    b = c;
  } else {
    r = c;
    b = x;
  }
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255].map(Math.round);
}

// Shortcuts between hex and HSL
const hslToHex = (h, s, l) => rgbToHex(...hslToRgb(h, s, l));
const hexToHsl = (hex) => rgbToHsl(...hexToRgb(hex));
// Make a color darker (negative) or lighter (positive)
function shade(hex, amt) {
  const t = amt < 0 ? 0 : 255,
    p = Math.abs(amt);
  return rgbToHex(...hexToRgb(hex).map((v) => v + (t - v) * p));
}

// Closest basic color name for a hex code
function colorName(hex) {
  const [h, s, l] = hexToHsl(hex || '#999999');
  if (l < 0.13) return 'Black';
  if (l > 0.93) return 'White';
  if (s < 0.14) return l > 0.84 ? 'White' : 'Gray';
  if (h >= 18 && h < 60 && l >= 0.62 && s < 0.65) return 'Beige';
  if (h >= 8 && h < 50 && l < 0.45) return 'Brown';
  if (h >= 205 && h < 260 && l < 0.3) return 'Navy';
  if ((h >= 300 || h < 12) && l >= 0.75) return 'Pink';
  if (h < 15 || h >= 345) return 'Red';
  if (h < 40) return 'Orange';
  if (h < 65) return 'Yellow';
  if (h < 165) return 'Green';
  if (h < 200) return 'Teal';
  if (h < 255) return 'Blue';
  if (h < 295) return 'Purple';
  return 'Pink';
}
