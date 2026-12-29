// Sessions signées (HMAC SHA-256) et mots de passe hachés (scrypt).
// Aucune clé secrète n'est écrite dans le code : elle vient de SESSION_SECRET.
import crypto from 'node:crypto';

const SESSION_MINUTES = 30; // sessions courtes (partie 7.8)

let devSecret = null;
function getSecret() {
  const secret = process.env.SESSION_SECRET;
  if (secret && secret.length >= 32) return secret;
  if (process.env.VERCEL || process.env.NODE_ENV === 'production') {
    throw new Error('SESSION_SECRET manquant ou trop court');
  }
  // En développement uniquement : une clé aléatoire, différente à chaque démarrage.
  devSecret ??= crypto.randomBytes(32).toString('hex');
  return devSecret;
}

const b64url = (buf) => Buffer.from(buf).toString('base64url');

export function createToken(payload) {
  const body = {
    ...payload,
    exp: Date.now() + SESSION_MINUTES * 60 * 1000,
  };
  const data = b64url(JSON.stringify(body));
  const sig = crypto.createHmac('sha256', getSecret()).update(data).digest('base64url');
  return { token: `${data}.${sig}`, expiresAt: new Date(body.exp).toISOString() };
}

export function verifyToken(token) {
  if (typeof token !== 'string' || !token.includes('.')) return null;
  const [data, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', getSecret()).update(data).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    if (typeof payload.exp !== 'number' || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

// Format stocké : scrypt$<sel hex>$<empreinte hex>
export function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 64);
  return `scrypt$${salt.toString('hex')}$${hash.toString('hex')}`;
}

export function verifyPassword(password, stored) {
  if (typeof stored !== 'string' || !stored.startsWith('scrypt$')) return false;
  const [, saltHex, hashHex] = stored.split('$');
  const expected = Buffer.from(hashHex, 'hex');
  const actual = crypto.scryptSync(String(password), Buffer.from(saltHex, 'hex'), expected.length);
  return crypto.timingSafeEqual(actual, expected);
}

// Middleware : vérifie la session à chaque demande (partie 7.8).
export function requireUser(req, res, next) {
  const header = req.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  const payload = verifyToken(token);
  if (!payload) {
    return res.status(401).json({ error: 'Connexion nécessaire' });
  }
  if (payload.role !== 'user') {
    return res.status(403).json({ error: 'Accès refusé' });
  }
  req.user = payload;
  next();
}
