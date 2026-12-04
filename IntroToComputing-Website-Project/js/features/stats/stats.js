// Stats screen
'use strict';

// Draw the stats screen
function renderStats() {
  const root = $('#stats-body');
  const items = state.items;
  if (!items.length) {
    root.innerHTML = `<div class="empty"><div class="empty-ico">${icon('stats', 38)}</div><h2>No stats yet</h2>
      <p>Add pieces and mark them as worn — your numbers will show up here.</p>
      <button class="btn primary" data-goto="wardrobe">Go to wardrobe</button></div>`;
    return;
  }

  // Totals
  const totalWears = items.reduce((a, it) => a + wearCount(it), 0);

  // Items worn in the last 30 days
  const worn30 = items.filter((it) => (it.wears || []).some((w) => daysAgo(w.d) <= 30)).length;
  const usage = Math.round((worn30 / items.length) * 100);

  // Most and least worn items
  const most = items
    .filter((it) => wearCount(it) > 0)
    .sort(
      (a, b) => wearCount(b) - wearCount(a) || (lastWorn(b) || '').localeCompare(lastWorn(a) || ''),
    )
    .slice(0, 5);
  const least = items
    .slice()
    .sort((a, b) => wearCount(a) - wearCount(b) || a.createdAt.localeCompare(b.createdAt))
    .slice(0, 5);

  // Counts for each chart
  const byCat = CATEGORIES.map((c) => [
    c.label,
    items.filter((i) => i.category === c.id).length,
  ]).filter((r) => r[1]);
  const byColor = tally(items, (i) => colorName(i.color)).map(([n, c]) => [n, c, colorSwatch(n)]);
  const bySeason = SEASONS.map((s) => [
    cap(s),
    items.filter((i) => i.seasons.includes(s)).length,
  ]).filter((r) => r[1]);
  const byOcc = OCCASIONS.map((o) => [
    cap(o),
    items.filter((i) => i.occasions.includes(o)).length,
  ]).filter((r) => r[1]);

  // Draw the page
  const ring = 2 * Math.PI * 15.915;
  root.innerHTML = `
    <div class="statcards">
      <div class="stat"><b>${items.length}</b><span>Items</span></div>
      <div class="stat"><b>${state.outfits.length}</b><span>Outfits</span></div>
      <div class="stat"><b>${totalWears}</b><span>Total wears</span></div>
    </div>
    <section class="panel usage">
      <svg viewBox="0 0 42 42" class="ring" role="img" aria-label="Usage rate ${usage} percent"><circle r="15.915" cx="21" cy="21" fill="none" stroke="var(--surface2)" stroke-width="5"/>
        <circle r="15.915" cx="21" cy="21" fill="none" stroke="var(--accent)" stroke-width="5" stroke-linecap="round" stroke-dasharray="${((usage / 100) * ring).toFixed(2)} ${ring.toFixed(2)}" transform="rotate(-90 21 21)"/>
        <text x="21" y="24" text-anchor="middle" class="ring-n">${usage}%</text></svg>
      <div><h2>Wardrobe usage rate</h2><p class="muted">${worn30} of ${items.length} piece${items.length === 1 ? '' : 's'} worn in the last 30 days.</p></div>
    </section>
    <div class="two-col">
      <section class="panel"><h2>Most worn</h2>${rankList(most, 'Nothing worn yet — tap “Wore it” on a piece.')}</section>
      <section class="panel"><h2>Least worn</h2>${rankList(least, 'No items yet.')}</section>
    </div>
    <div class="two-col">
      <section class="panel"><h2>By category</h2>${donutHTML(byCat)}</section>
      <section class="panel"><h2>By color</h2>${barsHTML(byColor, { color: 'sw' })}</section>
      <section class="panel"><h2>By season</h2>${barsHTML(bySeason)}<p class="muted small">An item can belong to more than one season.</p></section>
      <section class="panel"><h2>By occasion</h2>${barsHTML(byOcc)}<p class="muted small">An item can suit more than one occasion.</p></section>
    </div>`;
}
