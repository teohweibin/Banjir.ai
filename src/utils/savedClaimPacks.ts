import { SavedClaimPack } from '../types/flood';

const DB_NAME = 'banjir_ai_db';
const DB_VERSION = 1;
const STORE_NAME = 'claim_packs';
const LS_FALLBACK_KEY = 'banjir_ai_saved_packs_v1';

function sortNewestFirst(packs: SavedClaimPack[]): SavedClaimPack[] {
  return [...packs].sort(
    (a, b) => new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime(),
  );
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB is not available'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB'));
  });
}

function readLocalFallback(): SavedClaimPack[] {
  try {
    const raw = window.localStorage.getItem(LS_FALLBACK_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? sortNewestFirst(parsed as SavedClaimPack[]) : [];
  } catch {
    return [];
  }
}

function writeLocalFallback(packs: SavedClaimPack[]): void {
  const sorted = sortNewestFirst(packs);
  try {
    window.localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(sorted));
  } catch {
    // If full photos exceed localStorage quota, store without raw photo data so claim text still saves
    const compact = sorted.map((p) => ({ ...p, photos: [] }));
    window.localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(compact));
  }
}

export async function listSavedClaimPacks(): Promise<SavedClaimPack[]> {
  try {
    const db = await openDatabase();
    return await new Promise<SavedClaimPack[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const items = Array.isArray(req.result) ? (req.result as SavedClaimPack[]) : [];
        resolve(sortNewestFirst(items));
      };
      req.onerror = () => reject(req.error ?? new Error('Failed to read saved claim packs'));
      tx.oncomplete = () => db.close();
    });
  } catch {
    return readLocalFallback();
  }
}

export async function saveClaimPackRecord(pack: SavedClaimPack): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(pack);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error ?? new Error('Failed to save claim pack'));
      };
    });
  } catch {
    const existing = readLocalFallback().filter((p) => p.id !== pack.id);
    writeLocalFallback([pack, ...existing]);
  }
}

export async function deleteSavedClaimPack(id: string): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.delete(id);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error ?? new Error('Failed to delete claim pack'));
      };
    });
  } catch {
    const remaining = readLocalFallback().filter((p) => p.id !== id);
    writeLocalFallback(remaining);
  }
}
