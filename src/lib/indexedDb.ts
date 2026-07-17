const DB_NAME = 'SlideCraftDB';
const STORE_NAME = 'media_store';
const DB_VERSION = 1;

function getDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (e) => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function dbGet(key: string, defaultValue: any = null): Promise<any> {
  try {
    const db = await getDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => {
        resolve(req.result !== undefined ? req.result : defaultValue);
      };
      req.onerror = () => {
        resolve(defaultValue);
      };
    });
  } catch (e) {
    console.warn("IndexedDB not available, fallback to default", e);
    return defaultValue;
  }
}

export async function dbSet(key: string, value: any): Promise<void> {
  try {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(value, key);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (e) {
    console.error("IndexedDB write failed", e);
  }
}

export async function dbDel(key: string): Promise<void> {
  try {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(key);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (e) {
    console.error("IndexedDB delete failed", e);
  }
}

/**
 * Helper to identify plain objects, ignoring DOM elements, React elements,
 * and common non-serializable browser objects (Files, Blobs, Events, etc.)
 */
function isPlainObject(val: any): boolean {
  if (typeof val !== 'object' || val === null) return false;

  // Exclude DOM elements
  if (val instanceof Element || (val.nodeType !== undefined && val.nodeName !== undefined)) {
    return false;
  }

  // Exclude native file/blob structures
  if (val instanceof File || val instanceof Blob || val instanceof Event) {
    return false;
  }

  // Exclude React fiber/elements
  if (val.$$typeof !== undefined) {
    return false;
  }

  const proto = Object.getPrototypeOf(val);
  return proto === Object.prototype || proto === null;
}

/**
 * Recursively scans an object, offloads any "data:..." strings (base64 data URLs)
 * into IndexedDB, and replaces them with an "indexeddb:<uniqueKey>" token.
 */
export async function offloadLargeAssets(obj: any, pathPrefix: string = 'media'): Promise<any> {
  if (!obj) {
    return obj;
  }

  if (Array.isArray(obj)) {
    const newArray = [];
    for (let i = 0; i < obj.length; i++) {
      newArray.push(await offloadLargeAssets(obj[i], `${pathPrefix}_arr${i}`));
    }
    return newArray;
  }

  if (typeof obj !== 'object' || !isPlainObject(obj)) {
    return obj;
  }

  const newObj: any = {};
  for (const key of Object.keys(obj)) {
    const value = obj[key];
    if (typeof value === 'string' && value.startsWith('data:')) {
      // Determine unique ID for the asset
      let assetId = '';
      if (obj.id) {
        assetId = `${pathPrefix}_id_${obj.id}_${key}`;
      } else {
        assetId = `${pathPrefix}_${key}`;
      }
      
      // Save data URL to IndexedDB
      await dbSet(assetId, value);
      newObj[key] = `indexeddb:${assetId}`;
    } else if (value && (Array.isArray(value) || isPlainObject(value))) {
      newObj[key] = await offloadLargeAssets(value, `${pathPrefix}_${key}`);
    } else {
      newObj[key] = value;
    }
  }
  return newObj;
}

/**
 * Recursively scans an object, replacing any "indexeddb:<key>" token strings
 * with the actual base64 media loaded from IndexedDB.
 */
export async function resolveLargeAssets(obj: any): Promise<any> {
  if (!obj) {
    return obj;
  }

  if (Array.isArray(obj)) {
    const newArray = [];
    for (let i = 0; i < obj.length; i++) {
      newArray.push(await resolveLargeAssets(obj[i]));
    }
    return newArray;
  }

  if (typeof obj !== 'object' || !isPlainObject(obj)) {
    return obj;
  }

  const newObj: any = {};
  for (const key of Object.keys(obj)) {
    const value = obj[key];
    if (typeof value === 'string' && value.startsWith('indexeddb:')) {
      const dbKey = value.substring('indexeddb:'.length);
      const originalValue = await dbGet(dbKey, '');
      newObj[key] = originalValue;
    } else if (value && (Array.isArray(value) || isPlainObject(value))) {
      newObj[key] = await resolveLargeAssets(value);
    } else {
      newObj[key] = value;
    }
  }
  return newObj;
}
