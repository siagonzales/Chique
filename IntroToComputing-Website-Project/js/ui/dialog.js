// Dialog boxes
'use strict';

// Show a dialog with buttons; resolves with the clicked button value
function dialog({ title, message = '', buttons, typed }) {
  return new Promise((resolve) => {
    const btns = buttons
      .map(
        (b, i) =>
          `<button type="button" class="btn ${b.variant || ''}" data-i="${i}" ${b.needsTyped ? 'disabled' : ''}>${esc(b.label)}</button>`,
      )
      .join('');
    // Optional box where the user must type a word to confirm
    const typedHtml = typed
      ? `<label class="field"><span class="label">Type <b>${esc(typed)}</b> to confirm</span><input class="input" id="dlg-typed" autocomplete="off" autocapitalize="off" spellcheck="false" autofocus></label>`
      : '';
    const s = openSheet(
      `<div class="dlg"><h2>${esc(title)}</h2><div class="dlg-msg">${message}</div>${typedHtml}<div class="dlg-actions">${btns}</div></div>`,
      { className: 'dialog', title, onClose: () => resolve(null) },
    );
    const input = $('#dlg-typed', s.el);
    if (input) {
      input.addEventListener('input', () => {
        $$('button[data-i]', s.el).forEach((b) => {
          if (buttons[b.dataset.i].needsTyped) b.disabled = input.value !== typed;
        });
      });
    }
    // Resolve with the clicked button
    s.el.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-i]');
      if (!b || b.disabled) return;
      resolve(buttons[b.dataset.i].value);
      s.close();
    });
  });
}

// Simple Cancel / Confirm dialog (returns true or false)
const confirmDialog = ({ title, message, confirmText = 'Confirm', danger = false }) =>
  dialog({
    title,
    message,
    buttons: [
      { label: 'Cancel', value: false, variant: 'ghost' },
      { label: confirmText, value: true, variant: danger ? 'danger' : 'primary' },
    ],
  }).then((v) => v === true);
