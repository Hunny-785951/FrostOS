export type WallpaperMediaKind = 'image' | 'video';

export interface StoredWallpaperRecord {
  id: 'active';
  blob: Blob;
  kind: WallpaperMediaKind;
  mimeType: string;
  name: string;
  updatedAt: number;
}

const DB_NAME = 'browser-ui-studio-wallpapers';
const DB_VERSION = 1;
const STORE_NAME = 'wallpapers';

function openWallpaperDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open wallpaper storage.'));
  });
}

/** Saves an uploaded image or video Blob into IndexedDB without size-bloating base64 encoding. */
export async function saveWallpaperBlob(
  blob: Blob,
  kind: WallpaperMediaKind,
  name: string,
): Promise<StoredWallpaperRecord> {
  const db = await openWallpaperDb();
  const record: StoredWallpaperRecord = {
    id: 'active',
    blob,
    kind,
    mimeType: blob.type || (kind === 'video' ? 'video/mp4' : 'image/png'),
    name,
    updatedAt: Date.now(),
  };

  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Failed to save wallpaper.'));
  });

  db.close();
  return record;
}

/** Loads the active uploaded image or video Blob from IndexedDB, if present. */
export async function loadWallpaperBlob(): Promise<StoredWallpaperRecord | null> {
  const db = await openWallpaperDb();
  const record = await new Promise<StoredWallpaperRecord | null>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get('active');
    req.onsuccess = () => resolve((req.result as StoredWallpaperRecord | undefined) ?? null);
    req.onerror = () => reject(req.error ?? new Error('Failed to read wallpaper.'));
  });
  db.close();
  return record;
}

/** Deletes the active uploaded wallpaper Blob from IndexedDB. */
export async function clearWallpaperBlob(): Promise<void> {
  const db = await openWallpaperDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete('active');
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Failed to remove wallpaper.'));
  });
  db.close();
}
