# Chique: Technical Notes
## Built with 
| Technology | Role |
| --- | --- |
| HTML | Page structure: four screens in `index.html`, plus `about.html` |
| CSS | Layout, four themes (through CSS variables), animations, responsive design |
| JavaScript | All behaviour, split into small files by job |
| IndexedDB | Items with photos, outfits, saved theme |
| localStorage | Small settings: theme, grid or list, card size, sort |
| Canvas | Colour wheel, photo resizing, colour detection |
| SVG | Icons, drawn clothing shapes, charts |

## Folder layout

```
Chique/
    index.html          main app page
    about.html          about page
    css/
        base/            variables, themes, reset, animations
        layout/          header, page, navigation
        components/      buttons, forms, cards, chips, sheets, toast ...
        features/        one file per screen or sheet
        effects/         background picture
    js/
        core/            constants, database, state, router, app start
        utils/           dom, format, color, image helpers
        ui/              toast, icons, sheets, dialogs, chips, colour wheel
        features/        wardrobe, outfits, stats, settings
    images/             logo, background, navigation icons
    favicon/
```

## Data model
IndexedDB database `chique-db`:
| Store | Key | Holds |
| --- | --- | --- |
| `items` | `id` | name, category, colour, seasons, occasions, photo, favorite, wears, dates |
| `outfits` | `id` | name, item ids, occasions, seasons, favorite, wears, date |
| `meta` | `key` | small values such as the theme |

A *wear* is a record with a date (and the outfit it came from, if any). Wear counts, "last worn" and all stats are calculated from these records.

## Main features and how they work
**Photo handling.** A chosen photo is resized to at most 900 px and saved as a JPEG. If it is still over about 260 KB, quality and size are lowered and it is tried again (up to four times).

**Colour detection.** The photo is shrunk to 48 x 48 pixels. Pixels near the centre count more, and near-white and near-black pixels count less. Pixels are grouped into colour buckets, the biggest bucket wins, and the result is averaged with similar pixels. The colour is then matched to a basic name such as Beige or Navy.

**Filters and sorting.** Filters are kept in one state object. Every change re-runs the same function that filters, sorts and redraws the cards, so the screen always matches the state.

**Outfit builder.** Chosen pieces are stored per category. Shuffle picks one random piece for each unlocked category, with a set chance per category, and retries up to eight times to avoid a duplicate. Duplicates are found by sorting the item ids into one key.

**Wear and Undo.** Wearing something saves a timestamp. Undo removes the wears with that exact timestamp, so it never removes older ones.

**Stats.** Calculated each time the screen opens. The usage ring is the share of items worn in the last 30 days. The bar and donut charts are drawn as SVG.

**Backup.** Export writes everything, photos included, to one JSON file. Import checks each record and removes invalid data before asking whether to merge or replace.
