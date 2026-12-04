// Starts the app when the page loads
'use strict';

// Set up everything the app needs
async function init() {
  // Load saved view settings (grid/list, size, sort)
  try {
    const v = JSON.parse(localStorage.getItem('chique-view') || 'null');
    if (v) {
      if (['grid', 'list'].includes(v.view)) wf.view = v.view;
      if (v.density >= 100 && v.density <= 240) wf.density = v.density;
      if (['newest', 'most', 'least', 'az'].includes(v.sort)) wf.sort = v.sort;
    }
  } catch (e) {
    /* ignore */
  }

  // Build the filters and attach the event listeners
  renderFilterControls();
  renderOutfitFilters();
  bindWardrobe();
  bindOutfits();
  bindMenu();

  // Stats buttons and the bottom nav change the screen through the URL hash
  $('#stats-body').addEventListener('click', (e) => {
    const g = e.target.closest('[data-goto]');
    if (g) location.hash = g.dataset.goto;
  });

  $$('.nav-btn').forEach((b) =>
    b.addEventListener('click', () => {
      if (location.hash === '#' + b.dataset.view) showView(b.dataset.view);
      else location.hash = b.dataset.view;
    }),
  );
  window.addEventListener('hashchange', route);

  // Apply the saved theme first so the page does not flash
  let theme = null;
  try {
    theme = localStorage.getItem('chique-theme');
  } catch (e) {
    /* ignore */
  }
  applyTheme(theme || 'pastel');

  try {
    // Load saved items and outfits from the database
    [state.items, state.outfits] = await Promise.all([dbAll('items'), dbAll('outfits')]);
    const saved = await dbGet('meta', 'theme');
    if (saved && saved.value && saved.value !== state.theme) applyTheme(saved.value);
  } catch (err) {
    console.error(err);
    $('#fatal').hidden = false;
    $('#fatal').textContent =
      'Chique could not open its local database: ' +
      err.message +
      ' Try a different browser or turn off private mode.';
  }

  // Show the screen that matches the URL
  route();

  // Mark the app as ready
  document.documentElement.classList.add('ready');
}

// Run init once the page is ready
document.addEventListener('DOMContentLoaded', init);
