// Small messages
'use strict';

// Show a message (optional action button like Undo)
function toast(msg, opts = {}) {
  const host = $('#toast');
  if (!host) return;
  // Keep at most 3 messages
  while (host.children.length >= 3) host.firstElementChild.remove();
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = `<span>${esc(msg)}</span>`;
  if (opts.action) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = opts.action;
    b.addEventListener('click', () => {
      if (opts.onAction) opts.onAction();
      t.remove();
    });
    t.appendChild(b);
  }
  host.appendChild(t);
  // Remove after a few seconds
  setTimeout(() => t.remove(), opts.timeout || 4200);
}
