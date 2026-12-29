// Stockage en mémoire des données d'une session (prototype, données fictives).
// Chaque session ne voit que ses propres données.
import crypto from 'node:crypto';

const sessions = new Map();

function bucket(sid) {
  if (!sessions.has(sid)) {
    sessions.set(sid, { checkins: [], summaries: [], referrals: [], followups: [], chat: [] });
  }
  return sessions.get(sid);
}

export function newId(prefix) {
  return `${prefix}-${crypto.randomBytes(4).toString('hex')}`;
}

export function add(sid, collection, item) {
  bucket(sid)[collection].push(item);
  return item;
}

export function find(sid, collection, id) {
  return bucket(sid)[collection].find((x) => x.id === id) || null;
}

export function removeSession(sid) {
  return sessions.delete(sid);
}
