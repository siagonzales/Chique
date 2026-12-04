// Wardrobe screen events
'use strict';

// Attach events to the search, filters and cards
function bindWardrobe() {
  const root = $('#view-wardrobe');

  // Remember grid/list, size and sort
  const savePrefs = () => {
    try {
      localStorage.setItem(
        'chique-view',
        JSON.stringify({ view: wf.view, density: wf.density, sort: wf.sort }),
      );
    } catch (e) {
      /* ignore */
    }
  };

  // Toolbar controls
  $('#search').addEventListener(
    'input',
    debounce((e) => {
      wf.q = e.target.value;
      renderWardrobe();
    }, 80),
  );
  $('#sort').addEventListener('change', (e) => {
    wf.sort = e.target.value;
    savePrefs();
    renderWardrobe();
  });
  $('#view-grid').addEventListener('click', () => {
    wf.view = 'grid';
    savePrefs();
    renderWardrobe();
  });
  $('#view-list').addEventListener('click', () => {
    wf.view = 'list';
    savePrefs();
    renderWardrobe();
  });
  $('#density').addEventListener('input', (e) => {
    wf.density = +e.target.value;
    savePrefs();
    renderWardrobe();
  });
  $('#toggle-filters').addEventListener('click', (e) => {
    const p = $('#filter-panel'),
      open = p.hidden;
    p.hidden = !open;
    e.currentTarget.setAttribute('aria-expanded', String(open));
  });

  // Chips, clear button and card buttons
  root.addEventListener('click', (e) => {
    const chip = e.target.closest('.chip[data-group]');
    if (chip) {
      const g = chip.dataset.group,
        v = chip.dataset.val;
      if (g === 'fav') wf.fav = !wf.fav;
      else if (g === 'never') wf.never = !wf.never;
      else wf[g].has(v) ? wf[g].delete(v) : wf[g].add(v);
      renderWardrobe();
      return;
    }
    if (e.target.closest('[data-clear]')) {
      wf.cats.clear();
      wf.colors.clear();
      wf.seasons.clear();
      wf.occasions.clear();
      wf.fav = wf.never = false;
      wf.q = '';
      $('#search').value = '';
      renderWardrobe();
      return;
    }
    if (e.target.closest('[data-add]')) {
      openItemForm();
      return;
    }
    const card = e.target.closest('.card');
    const act = e.target.closest('[data-action]');
    if (!card || !act) return;
    const id = card.dataset.id;

    ({
      open: openItemDetail,
      fav: toggleFav,
      wore: wearItem,
      edit: openItemForm,
      delete: deleteItem,
    })[act.dataset.action](id);
  });
  // Add button
  $('#fab').addEventListener('click', () => openItemForm());
}
