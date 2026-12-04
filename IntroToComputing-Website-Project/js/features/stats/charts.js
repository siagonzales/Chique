// Chart helpers for the stats screen
'use strict';

// Count how often each value appears (most first)
function tally(items, keyFn) {
  const m = new Map();
  items.forEach((it) => {
    [].concat(keyFn(it)).forEach((k) => {
      if (k) m.set(k, (m.get(k) || 0) + 1);
    });
  });
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}

// Horizontal bar chart
function barsHTML(rows, { color } = {}) {
  if (!rows.length) return '<p class="muted small">No data yet.</p>';

  const max = Math.max(...rows.map((r) => r[1]));
  return `<ul class="bars">${rows
    .map(
      ([label, n, sw]) => `
    <li><span class="bl">${sw ? `<i class="dot" style="background:${sw}"></i>` : ''}${esc(label)}</span>
      <span class="bar"><i style="width:${Math.max(4, (n / max) * 100)}%;${sw && color === 'sw' ? `background:${sw}` : ''}"></i></span>
      <b>${n}</b></li>`,
    )
    .join('')}</ul>`;
}

// Donut chart
function donutHTML(rows) {
  if (!rows.length) return '<p class="muted small">No data yet.</p>';
  const total = rows.reduce((a, r) => a + r[1], 0);
  // Colors for the slices
  const palette = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--c5)'];

  // Circle size (this radius gives a circumference of about 100)
  const R = 15.915,
    C = 2 * Math.PI * R;
  let off = 0;

  // One arc per row
  const arcs = rows
    .map(([, n], i) => {
      const len = (n / total) * C;
      const a = `<circle r="${R}" cx="21" cy="21" fill="none" stroke="${palette[i % 5]}" stroke-width="6" stroke-dasharray="${len.toFixed(2)} ${(C - len).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 21 21)"/>`;
      off += len;
      return a;
    })
    .join('');
  return `<div class="donut-wrap">
    <svg viewBox="0 0 42 42" class="donut" role="img" aria-label="Items by category"><circle r="${R}" cx="21" cy="21" fill="none" stroke="var(--surface2)" stroke-width="6"/>${arcs}
      <text x="21" y="22.5" text-anchor="middle" class="donut-n">${total}</text><text x="21" y="27" text-anchor="middle" class="donut-l">items</text></svg>
    <ul class="legend">${rows.map(([l, n], i) => `<li><i class="dot" style="background:${palette[i % 5]}"></i>${esc(l)} <b>${n}</b> <span class="muted">(${Math.round((n / total) * 100)}%)</span></li>`).join('')}</ul></div>`;
}

// Numbered list of items
function rankList(items, empty) {
  if (!items.length) return `<p class="muted small">${empty}</p>`;
  return `<ol class="rank">${items
    .map(
      (it, i) => `
    <li><span class="rk">${i + 1}</span><img src="${itemImg(it)}" alt=""><span class="rn"><b>${esc(it.name)}</b>
      <small class="muted">${esc(catLabel(it.category, false))}${lastWorn(it) ? ' · last ' + esc(relDate(lastWorn(it))) : ' · never worn'}</small></span>
      <span class="rc">${wearCount(it)}×</span></li>`,
    )
    .join('')}</ol>`;
}
