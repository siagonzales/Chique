// Settings screen
'use strict';

// Draw the theme list and storage info
function renderMenu() {
  $('#theme-list').innerHTML = THEMES.map(
    (t) => `
    <button type="button" class="theme-card" data-theme-id="${t.id}" aria-pressed="${state.theme === t.id}">
      <span class="theme-dots">${t.dots.map((d) => `<i style="background:${d}"></i>`).join('')}</span>
      <b>${esc(t.name)}</b><small>${esc(t.note)}</small>
      <span class="theme-check">${icon('check', 16)}</span></button>`,
  ).join('');
  updateStorage();
}

// Delete everything (must type DELETE first)
async function deleteAllData() {
  const choice = await dialog({
    title: 'Delete all data?',
    message: `<p>This permanently removes <b>${state.items.length}</b> items, <b>${state.outfits.length}</b> outfits and all wear history from this device. It cannot be undone — consider saving a backup first.</p>`,
    typed: 'DELETE',
    buttons: [
      { label: 'Cancel', value: false, variant: 'ghost' },
      { label: 'Delete everything', value: true, variant: 'danger', needsTyped: true },
    ],
  });
  if (!choice) return;
  const ok = await safely(async () => {
    await dbClear('items');
    await dbClear('outfits');
  });
  if (!ok) return;
  state.items = [];
  state.outfits = [];
  renderMenu();
  toast('All data deleted');
}

// Click handling for settings
function bindMenu() {
  const root = $('#view-menu');
  root.addEventListener('click', async (e) => {
    // Change theme
    const th = e.target.closest('[data-theme-id]');

    if (th) {
      applyTheme(th.dataset.themeId);
      await safely(() => dbPut('meta', { key: 'theme', value: state.theme }));
      renderMenu();
      return;
    }
    if (e.target.closest('#btn-export')) exportData();
    else if (e.target.closest('#btn-import')) $('#import-file').click();
    else if (e.target.closest('#btn-delete-all')) deleteAllData();
  });

  // Import the chosen file
  $('#import-file').addEventListener('change', (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (f) importData(f);
  });
}
