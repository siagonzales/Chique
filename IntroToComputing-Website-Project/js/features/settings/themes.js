// Themes
'use strict';

// Theme list (colors shown in settings)
const THEMES = [
  {
    id: 'pastel',
    name: 'Normal',
    note: 'Soft pastel',
    dots: ['#fbf5f7', '#a8567b', '#e9dcf6'],
    meta: '#fbf5f7',
  },
  {
    id: 'dark',
    name: 'Dark',
    note: 'Easy on the eyes',
    dots: ['#141119', '#d4a5e6', '#4a3a63'],
    meta: '#141119',
  },
  {
    id: 'spring',
    name: 'Spring',
    note: 'Fresh & floral',
    dots: ['#f4fbf1', '#368247', '#ffdfe9'],
    meta: '#f4fbf1',
  },
  {
    id: 'vintage',
    name: 'Vintage',
    note: 'Warm parchment',
    dots: ['#f0e6d2', '#8a4b2d', '#d9bd8a'],
    meta: '#f0e6d2',
  },
];

// Apply a theme and remember it
function applyTheme(id) {
  const t = THEMES.find((x) => x.id === id) || THEMES[0];
  state.theme = t.id;
  document.documentElement.setAttribute('data-theme', t.id);
  const m = $('meta[name="theme-color"]');
  if (m) m.setAttribute('content', t.meta);
  try {
    localStorage.setItem('chique-theme', t.id);
  } catch (e) {
    /* ignore */
  }
}
