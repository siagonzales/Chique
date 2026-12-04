// Sheets (pop-up panels)
'use strict';

// Open sheets, the last one is on top
const sheetStack = [];

// Open a sheet with the given HTML; returns { el, close }
function openSheet(html, { className = '', title = '', onClose } = {}) {
  const root = $('#sheet-root');
  const back = document.createElement('div');
  back.className = 'backdrop';
  back.innerHTML = `<div class="sheet ${className}" role="dialog" aria-modal="true" aria-label="${esc(title)}" tabindex="-1">${html}</div>`;
  root.appendChild(back);
  const el = back.firstElementChild;
  const opener = document.activeElement;
  let closed = false;
  const api = {
    el,
    close() {
      if (closed) return;
      closed = true;
      const i = sheetStack.indexOf(api);
      if (i >= 0) sheetStack.splice(i, 1);
      back.remove();
      document.body.classList.toggle('locked', sheetStack.length > 0);
      if (onClose) onClose();
      if (opener && opener.focus && document.contains(opener))
        opener.focus({ preventScroll: true });
    },
  };
  // Click outside or on a close button to close
  back.addEventListener('mousedown', (e) => {
    if (e.target === back) api.close();
  });
  el.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) api.close();
  });
  sheetStack.push(api);
  document.body.classList.add('locked');
  // Fade in and focus
  requestAnimationFrame(() => {
    back.classList.add('in');
    const first = el.querySelector('[autofocus]');
    (first || el).focus({ preventScroll: true });
  });
  return api;
}

// Escape closes the top sheet
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && sheetStack.length) sheetStack[sheetStack.length - 1].close();
});
