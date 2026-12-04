// Shared constants
'use strict';

// App name and version
const APP_NAME = 'Chique';
const APP_VERSION = '1.0.0';

// Clothing categories
const CATEGORIES = [
  { id: 'top', label: 'Tops', one: 'Top' },
  { id: 'bottom', label: 'Bottoms', one: 'Bottom' },
  { id: 'outerwear', label: 'Outerwear', one: 'Outerwear' },
  { id: 'shoes', label: 'Shoes', one: 'Shoes' },
  { id: 'accessories', label: 'Accessories', one: 'Accessories' },
];

// Get a category name (plural by default)
const catLabel = (id, plural = true) => {
  const c = CATEGORIES.find((x) => x.id === id);
  return c ? (plural ? c.label : c.one) : cap(id);
};

// Seasons and occasions used for tagging
const SEASONS = ['spring', 'summer', 'fall', 'winter'];
const OCCASIONS = ['casual', 'work', 'formal', 'party', 'date', 'sport', 'travel'];

// Basic color names with their hex codes
const COLOR_NAMES = [
  { name: 'Black', hex: '#222222' },
  { name: 'White', hex: '#f7f7f7' },
  { name: 'Gray', hex: '#9a9a9a' },
  { name: 'Beige', hex: '#dcc7a1' },
  { name: 'Brown', hex: '#7b5237' },
  { name: 'Red', hex: '#d23b3b' },
  { name: 'Orange', hex: '#ef8a2f' },
  { name: 'Yellow', hex: '#f2cf3d' },
  { name: 'Green', hex: '#4c9a56' },
  { name: 'Teal', hex: '#2e9a9a' },
  { name: 'Blue', hex: '#3d7fd6' },
  { name: 'Navy', hex: '#1f2f5c' },
  { name: 'Purple', hex: '#8a56c4' },
  { name: 'Pink', hex: '#ee8fb3' },
];

// Get the hex code for a color name
const colorSwatch = (name) => (COLOR_NAMES.find((c) => c.name === name) || {}).hex || '#999999';
