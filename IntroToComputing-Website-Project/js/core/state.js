// App data and small helpers
'use strict';

// All items and outfits live here while the app runs
const state = { items: [], outfits: [], theme: 'pastel' };

// Find an item or outfit by id
const itemById = (id) => state.items.find((i) => i.id === id);
const outfitById = (id) => state.outfits.find((o) => o.id === id);

// How many times something was worn
const wearCount = (x) => (x.wears || []).length;

// Date of the most recent wear
const lastWorn = (x) => {
  const w = x.wears || [];
  return w.length ? w.reduce((a, b) => (a.d > b.d ? a : b)).d : null;
};

// Outfits that contain an item
const itemOutfits = (itemId) => state.outfits.filter((o) => o.itemIds.includes(itemId));

// Save to the database
const saveItem = (it) => safely(() => dbPut('items', it));
const saveOutfit = (o) => safely(() => dbPut('outfits', o));
