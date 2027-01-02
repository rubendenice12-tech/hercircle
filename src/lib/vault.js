// Coffre-fort : photos gardées sur l'appareil, chiffrées avec un code choisi par l'utilisatrice.
// Rien n'est envoyé au serveur. Chiffrement AES-GCM, clé dérivée du code (PBKDF2, 250 000 tours).
// Sans le code, les photos ne peuvent pas être lues : un code oublié oblige à vider le coffre.

const DB = 'hc-coffre';
const enc = new TextEncoder();
const CHECK = 'hercircle-coffre';

function open() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => {
      req.result.createObjectStore('meta');
      req.result.createObjectStore('items', { keyPath: 'id' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx(store, mode, fn) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const t = db.transaction(store, mode);
    const out = fn(t.objectStore(store));
    t.oncomplete = () => { db.close(); resolve(out instanceof IDBRequest ? out.result : out); };
    t.onerror = () => { db.close(); reject(t.error); };
  });
}

async function derive(code, salt) {
  const base = await crypto.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 250000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

const rand = (n) => crypto.getRandomValues(new Uint8Array(n));

export const isSupported = () => typeof indexedDB !== 'undefined' && !!globalThis.crypto?.subtle;

export async function getMeta() {
  return tx('meta', 'readonly', (s) => s.get('lock'));
}

export async function create(code) {
  const salt = rand(16);
  const key = await derive(code, salt);
  const iv = rand(12);
  const check = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(CHECK));
  await tx('meta', 'readwrite', (s) => s.put({ salt, iv, check }, 'lock'));
  return key;
}

// Renvoie la clé si le code est bon, sinon null.
export async function unlock(code) {
  const meta = await getMeta();
  if (!meta) return null;
  const key = await derive(code, meta.salt);
  try {
    await crypto.subtle.decrypt({ name: 'AES-GCM', iv: meta.iv }, key, meta.check);
    return key;
  } catch {
    return null;
  }
}

export async function addPhoto(key, file, note) {
  const iv = rand(12);
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, await file.arrayBuffer());
  const item = { id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, addedAt: new Date().toISOString(), takenAt: file.lastModified ? new Date(file.lastModified).toISOString() : null, name: file.name, type: file.type || 'image/jpeg', note: note || '', iv, data };
  await tx('items', 'readwrite', (s) => s.put(item));
  return item.id;
}

// Liste déchiffrée : chaque photo devient une adresse blob: locale, à libérer après usage.
export async function list(key) {
  const items = await tx('items', 'readonly', (s) => s.getAll());
  const out = [];
  for (const it of items.sort((a, b) => b.addedAt.localeCompare(a.addedAt))) {
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: it.iv }, key, it.data);
    out.push({ id: it.id, addedAt: it.addedAt, takenAt: it.takenAt, name: it.name, note: it.note, url: URL.createObjectURL(new Blob([plain], { type: it.type })) });
  }
  return out;
}

export async function remove(id) {
  await tx('items', 'readwrite', (s) => s.delete(id));
}

// Vide entièrement le coffre (code oublié, ou choix de l'utilisatrice).
export async function wipe() {
  await new Promise((resolve, reject) => {
    const req = indexedDB.deleteDatabase(DB);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
    req.onblocked = () => resolve();
  });
}
