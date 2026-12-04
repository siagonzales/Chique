// Local database (IndexedDB)
'use strict';

// Database name and version
const DB_NAME = 'chique-db';
const DB_VERSION = 1;

// Keeps the open connection so it can be reused
let _db = null;

// Tables: [name, key]
const STORES = [
  ['items', 'id'],
  ['outfits', 'id'],
  ['meta', 'key'],
];

// Open the database (creates missing tables)
function openDB() {
  if (_db) return Promise.resolve(_db);

  // Try to open the database (optionally at a newer version)
  const attempt = (version) =>
    new Promise((resolve, reject) => {
      const req = version ? indexedDB.open(DB_NAME, version) : indexedDB.open(DB_NAME);

      // Create any missing tables
      req.onupgradeneeded = () => {
        const db = req.result;
        STORES.forEach(([name, key]) => {
          if (!db.objectStoreNames.contains(name)) db.createObjectStore(name, { keyPath: key });
        });
      };
      req.onblocked = () => reject(new Error('Close other Chique tabs and reload.'));
      req.onerror = () => reject(req.error);
      req.onsuccess = () => resolve(req.result);
    });
  return (async () => {
    if (!window.indexedDB) throw new Error('IndexedDB is not supported in this browser.');
    // Open it, and upgrade the version if a table is missing
    let db = await attempt();
    if (STORES.some(([name]) => !db.objectStoreNames.contains(name))) {
      const next = db.version + 1;
      db.close();
      db = await attempt(next);
    }

    db.onversionchange = () => {
      db.close();
      _db = null;
    };
    _db = db;
    return db;
  })();
}

// Run one read or write on a table
function dbTx(store, mode, fn) {
  return openDB().then(
    (db) =>
      new Promise((resolve, reject) => {
        const t = db.transaction(store, mode);
        const s = t.objectStore(store);
        let out;

        const r = fn(s);
        if (r)
          r.onsuccess = () => {
            out = r.result;
          };

        t.oncomplete = () => resolve(out);
        t.onerror = () => reject(t.error);
        t.onabort = () => reject(t.error || new Error('Transaction aborted'));
      }),
  );
}

// Short helpers for common database actions
const dbAll = (store) => dbTx(store, 'readonly', (s) => s.getAll());
const dbGet = (store, key) => dbTx(store, 'readonly', (s) => s.get(key));
const dbPut = (store, obj) => dbTx(store, 'readwrite', (s) => s.put(obj));
const dbDel = (store, key) => dbTx(store, 'readwrite', (s) => s.delete(key));
const dbClear = (store) => dbTx(store, 'readwrite', (s) => s.clear());

// Save many records in one go
function dbPutMany(store, arr) {
  return openDB().then(
    (db) =>
      new Promise((resolve, reject) => {
        const t = db.transaction(store, 'readwrite');
        const s = t.objectStore(store);
        arr.forEach((o) => s.put(o));
        t.oncomplete = () => resolve();
        t.onerror = () => reject(t.error);
        t.onabort = () => reject(t.error || new Error('Transaction aborted'));
      }),
  );
}

// Run a save and show a message if it fails
async function safely(
  promiseFactory,
  failMsg = 'Could not save. Your browser storage may be full.',
) {
  try {
    await promiseFactory();
    return true;
  } catch (err) {
    console.error(err);
    toast(
      err && err.name === 'QuotaExceededError'
        ? 'Storage is full — delete some photos or export a backup.'
        : failMsg,
    );
    return false;
  }
}
