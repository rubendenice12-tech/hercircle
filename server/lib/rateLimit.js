// Limite le nombre de demandes par adresse IP (réponse 429).
// En mémoire : suffisant pour un prototype. La version commerciale utiliserait un stockage partagé.
export function rateLimit({ windowMs, max, message = 'Trop de demandes' }) {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now();
    const key = req.ip || 'inconnu';
    const entry = hits.get(key);
    if (!entry || entry.reset < now) {
      hits.set(key, { count: 1, reset: now + windowMs });
      return next();
    }
    entry.count += 1;
    if (entry.count > max) {
      res.set('Retry-After', String(Math.ceil((entry.reset - now) / 1000)));
      return res.status(429).json({ error: message });
    }
    next();
  };
}
