// Export and import backups
'use strict';

// Save everything as a JSON file
function exportData() {
  const payload = {
    app: APP_NAME,
    version: APP_VERSION,
    exportedAt: nowISO(),
    theme: state.theme,
    note: 'Chique backup. Images are stored as base64 data URLs.',
    items: state.items,
    outfits: state.outfits,
  };

  // Download the file
  const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `chique-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  toast(`Backup saved · ${fmtBytes(blob.size)}`);
}

// Keep only the strings from a list
const arr = (x) => (Array.isArray(x) ? x.filter((v) => typeof v === 'string') : []);

// Check and clean an imported item
function cleanItem(r) {
  if (!r || typeof r !== 'object' || !r.id || typeof r.name !== 'string') return null;
  return {
    id: String(r.id),
    name: r.name.slice(0, 60),
    category: CATEGORIES.some((c) => c.id === r.category) ? r.category : 'top',
    color: /^#[0-9a-f]{6}$/i.test(r.color) ? r.color.toLowerCase() : '#cccccc',
    seasons: arr(r.seasons).filter((s) => SEASONS.includes(s)),
    occasions: arr(r.occasions).filter((o) => OCCASIONS.includes(o)),
    image: typeof r.image === 'string' && r.image.startsWith('data:image/') ? r.image : '',
    favorite: !!r.favorite,
    wears: Array.isArray(r.wears)
      ? r.wears.filter((w) => w && typeof w.d === 'string').map((w) => ({ d: w.d, o: w.o || null }))
      : [],
    createdAt: typeof r.createdAt === 'string' ? r.createdAt : nowISO(),
    updatedAt: typeof r.updatedAt === 'string' ? r.updatedAt : nowISO(),
  };
}

// Check and clean an imported outfit
function cleanOutfit(r) {
  if (!r || typeof r !== 'object' || !r.id || typeof r.name !== 'string') return null;
  return {
    id: String(r.id),
    name: r.name.slice(0, 50),
    itemIds: arr(r.itemIds),
    occasions: arr(r.occasions).filter((o) => OCCASIONS.includes(o)),
    seasons: arr(r.seasons).filter((s) => SEASONS.includes(s)),
    favorite: !!r.favorite,
    wears: Array.isArray(r.wears)
      ? r.wears.filter((w) => w && typeof w.d === 'string').map((w) => ({ d: w.d }))
      : [],
    createdAt: typeof r.createdAt === 'string' ? r.createdAt : nowISO(),
  };
}

// Read a backup file and restore it
async function importData(file) {
  let data;

  // Read the file
  try {
    data = JSON.parse(await file.text());
  } catch (e) {
    toast('That file is not valid JSON.');
    return;
  }
  if (
    !data ||
    data.app !== APP_NAME ||
    !Array.isArray(data.items) ||
    !Array.isArray(data.outfits)
  ) {
    toast('This does not look like a Chique backup.');
    return;
  }

  // Clean the data
  const items = data.items.map(cleanItem).filter(Boolean);
  const outfits = data.outfits.map(cleanOutfit).filter(Boolean);

  // Ask to merge or replace
  const choice = await dialog({
    title: 'Restore this backup?',
    message: `<p>The file has <b>${items.length}</b> item${items.length === 1 ? '' : 's'} and <b>${outfits.length}</b> outfit${outfits.length === 1 ? '' : 's'}.</p>
      <p><b>Merge</b> adds what is missing and keeps your current data. <b>Replace</b> swaps everything for the backup.</p>`,
    buttons: [
      { label: 'Cancel', value: null, variant: 'ghost' },
      { label: 'Merge', value: 'merge' },
      { label: 'Replace all', value: 'replace', variant: 'danger' },
    ],
  });
  if (!choice) return;

  // Save the imported data
  const ok = await safely(async () => {
    if (choice === 'replace') {
      await dbClear('items');
      await dbClear('outfits');
    }
    const haveI = new Set(choice === 'replace' ? [] : state.items.map((i) => i.id));
    const haveO = new Set(choice === 'replace' ? [] : state.outfits.map((o) => o.id));
    const addI = items.filter((i) => !haveI.has(i.id)),
      addO = outfits.filter((o) => !haveO.has(o.id));
    await dbPutMany('items', addI);
    await dbPutMany('outfits', addO);
    state.items = choice === 'replace' ? addI : state.items.concat(addI);
    state.outfits = choice === 'replace' ? addO : state.outfits.concat(addO);
  }, 'Import failed — the backup may be too large for this browser.');
  if (!ok) {
    await reloadFromDB();
    return;
  }
  if (choice === 'replace' && THEMES.some((t) => t.id === data.theme)) {
    applyTheme(data.theme);
    await dbPut('meta', { key: 'theme', value: data.theme });
  }
  renderMenu();
  toast('Backup restored');
}

// Reload data from the database
async function reloadFromDB() {
  [state.items, state.outfits] = await Promise.all([dbAll('items'), dbAll('outfits')]);
}
