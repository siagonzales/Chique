// Add and edit item form
'use strict';

// Open the form to add or edit an item
function openItemForm(id) {
  const editing = id ? itemById(id) : null;
  // Working copy (changes are saved only when you press Save)
  const draft = editing
    ? { ...editing, seasons: [...editing.seasons], occasions: [...editing.occasions] }
    : { name: '', category: 'top', color: '#e6b8c8', seasons: [], occasions: [], image: '' };

  // If the color was not picked by hand, it can be detected from the photo
  let colorTouched = !!editing;

  const chipsFor = (group, list, labelFn, sel) =>
    list
      .map((v) => chipHTML({ label: labelFn(v), value: v, group, pressed: sel.includes(v) }))
      .join('');

  // Build the form
  const s = openSheet(
    `<form class="form" novalidate>
      <header class="sheet-head"><h2>${editing ? 'Edit item' : 'Add item'}</h2>
        <button type="button" class="icon-btn" data-close aria-label="Close">${icon('x', 20)}</button></header>
      <div class="sheet-body">
        <div class="field">
          <span class="label">Photo</span>
          <div class="photo-box" id="photo-box">
            <img id="photo-prev" alt="Photo preview" hidden>
            <div class="photo-empty" id="photo-empty">${icon('image', 34)}<span>No photo yet</span></div>
          </div>
          <div class="photo-actions">
            <label class="btn small">${icon('upload', 16)} Choose photo<input id="photo-file" type="file" accept="image/*" hidden></label>
            <label class="btn small">${icon('camera', 16)} Camera<input id="photo-cam" type="file" accept="image/*" capture="environment" hidden></label>
            <button type="button" class="btn small ghost" id="photo-remove" hidden>Remove</button>
          </div>
          <p class="hint" id="photo-info">Photos are resized and compressed before saving.</p>
        </div>
        <div class="field"><label class="label" for="f-name">Name</label>
          <input class="input" id="f-name" maxlength="60" placeholder="e.g. Cream linen blazer" value="${esc(draft.name)}" autocomplete="off">
          <p class="error" id="err-name" hidden>Please give this item a name.</p></div>
        <div class="field"><span class="label">Category</span>
          <div class="chips" id="f-cat" role="radiogroup">${CATEGORIES.map((c) =>
            chipHTML({ label: c.one, value: c.id, group: 'cat', pressed: draft.category === c.id }),
          ).join('')}</div></div>
        <div class="field"><span class="label">Color <small>— pick on the wheel</small></span>
          <div class="colorpick" id="colorpick"></div>
          <button type="button" class="btn small" id="detect" disabled>${icon('drop', 16)} Detect color from photo</button></div>
        <div class="field"><span class="label">Season <small>— choose all that apply</small></span>
          <div class="chips" id="f-season">${chipsFor('season', SEASONS, cap, draft.seasons)}</div></div>
        <div class="field"><span class="label">Occasion <small>— choose all that apply</small></span>
          <div class="chips" id="f-occ">${chipsFor('occ', OCCASIONS, cap, draft.occasions)}</div></div>
      </div>
      <footer class="sheet-foot"><button type="button" class="btn ghost" data-close>Cancel</button>
        <button type="submit" class="btn primary">${editing ? 'Save changes' : 'Save item'}</button></footer>
    </form>`,
    { className: 'tall', title: editing ? 'Edit item' : 'Add item' },
  );

  const el = s.el;

  // Color wheel
  const wheel = createColorWheel($('#colorpick', el), {
    color: draft.color,
    onChange: (hex) => {
      draft.color = hex;
      colorTouched = true;
    },
  });

  // Photo preview
  const prev = $('#photo-prev', el),
    empty = $('#photo-empty', el),
    info = $('#photo-info', el);

  // Show or hide the photo and its buttons
  function showPhoto() {
    prev.hidden = !draft.image;
    empty.hidden = !!draft.image;
    if (draft.image) prev.src = draft.image;
    $('#photo-remove', el).hidden = !draft.image;
    $('#detect', el).disabled = !draft.image;
  }

  // Compress the photo and detect its color
  async function handleFile(file) {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast('Please choose an image file.');
      return;
    }
    info.textContent = 'Compressing…';
    try {
      const res = await compressImage(file);
      draft.image = res.dataUrl;
      info.textContent = `Compressed ${fmtBytes(res.before)} → ${fmtBytes(res.after)}`;
      showPhoto();
      if (!colorTouched) {
        const c = await dominantColor(res.dataUrl);
        if (c) {
          wheel.set(c);
          draft.color = c;
          toast(`Color detected: ${colorName(c)}`);
        }
      }
    } catch (err) {
      console.error(err);
      info.textContent = 'Could not read that image. Try another one.';
    }
  }
  // Photo buttons
  $('#photo-file', el).addEventListener('change', (e) => {
    handleFile(e.target.files[0]);
    e.target.value = '';
  });
  $('#photo-cam', el).addEventListener('change', (e) => {
    handleFile(e.target.files[0]);
    e.target.value = '';
  });
  $('#photo-remove', el).addEventListener('click', () => {
    draft.image = '';
    info.textContent = 'Photo removed.';
    showPhoto();
  });
  $('#detect', el).addEventListener('click', async () => {
    const c = draft.image && (await dominantColor(draft.image));
    if (c) {
      wheel.set(c);
      draft.color = c;
      colorTouched = true;
      toast(`Color detected: ${colorName(c)}`);
    }
  });
  showPhoto();

  // Category, season and occasion chips
  el.addEventListener('click', (e) => {
    const c = e.target.closest('.chip[data-group]');
    if (!c) return;
    const g = c.dataset.group,
      v = c.dataset.val;
    if (g === 'cat') {
      draft.category = v;
      $$('#f-cat .chip', el).forEach((x) =>
        x.setAttribute('aria-pressed', String(x.dataset.val === v)),
      );
      return;
    }
    const arr = g === 'season' ? draft.seasons : draft.occasions;
    const i = arr.indexOf(v);
    if (i >= 0) arr.splice(i, 1);
    else arr.push(v);
    c.setAttribute('aria-pressed', String(i < 0));
  });

  // Save the item
  $('form', el).addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = $('#f-name', el).value.trim();
    $('#err-name', el).hidden = !!name;
    if (!name) {
      $('#f-name', el).focus();
      return;
    }
    const stamp = nowISO();

    // Update the existing item or create a new one
    const item = editing
      ? Object.assign(editing, {
          name,
          category: draft.category,
          color: draft.color,
          seasons: draft.seasons,
          occasions: draft.occasions,
          image: draft.image,
          updatedAt: stamp,
        })
      : {
          id: uid(),
          name,
          category: draft.category,
          color: draft.color,
          seasons: draft.seasons,
          occasions: draft.occasions,
          image: draft.image,
          favorite: false,
          wears: [],
          createdAt: stamp,
          updatedAt: stamp,
        };
    if (!(await saveItem(item))) return;
    if (!editing) state.items.push(item);
    s.close();
    renderWardrobe();
    refreshDetail(item.id);
    toast(editing ? 'Changes saved' : 'Added to your wardrobe');
  });

  // Focus the name box for new items
  setTimeout(() => {
    if (!editing) $('#f-name', el).focus();
  }, 60);
}
