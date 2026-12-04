// Switches between the four screens
'use strict';

// Screen names
const VIEWS = ['wardrobe', 'outfits', 'stats', 'menu'];

// Function that draws each screen
const RENDER = {
  wardrobe: () => renderWardrobe(),
  outfits: () => renderOutfits(),
  stats: () => renderStats(),
  menu: () => renderMenu(),
};

// Show one screen and update the nav buttons
function showView(name) {
  if (!VIEWS.includes(name)) name = 'wardrobe';
  VIEWS.forEach((v) => {
    const on = v === name;
    $('#view-' + v).classList.toggle('active', on);
    const btn = $(`.nav-btn[data-view="${v}"]`);
    btn.classList.toggle('active', on);
    if (on) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  });
  $('#fab').hidden = name !== 'wardrobe';
  RENDER[name]();
  window.scrollTo({ top: 0 });
  document.title = `${cap(name === 'menu' ? 'Settings' : name)} · Chique`;
}

// Read the screen name from the URL hash
const route = () => showView((location.hash || '#wardrobe').slice(1));
