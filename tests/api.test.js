// Tests automatiques de l'API : npm test
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../server/app.js';
import { answer } from '../server/lib/chatbot.js';

let server;
let base;
let token;

const ANSWERS = { reason: 'perte', since: 'semaines', need: 'parler', hasPro: 'non', safe: 'oui' };

async function call(method, path, body, auth = token) {
  const res = await fetch(`${base}${path}`, {
    method,
    headers: {
      'content-type': 'application/json',
      ...(auth ? { authorization: `Bearer ${auth}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
}

before(async () => {
  server = createApp().listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}/api`;
  const login = await call('POST', '/auth/login', { mode: 'guest' }, null);
  token = login.body.token;
});

after(() => server.close());

test('POST /auth/login ouvre une session invitée', async () => {
  const res = await call('POST', '/auth/login', { mode: 'guest' }, null);
  assert.equal(res.status, 201);
  assert.ok(res.body.token);
});

test('POST /auth/login refuse un mauvais mot de passe sans rien révéler', async () => {
  const res = await call('POST', '/auth/login', { email: 'inconnue@exemple.test', password: 'faux' }, null);
  assert.equal(res.status, 401);
  assert.equal(res.body.error, 'E-mail ou mot de passe incorrect');
});

test('une adresse protégée sans session répond 401', async () => {
  const res = await call('POST', '/checkins', { answers: ANSWERS }, null);
  assert.equal(res.status, 401);
});

test('une session falsifiée est refusée', async () => {
  const res = await call('POST', '/chat', { message: 'bonjour' }, `${token}x`);
  assert.equal(res.status, 401);
});

test('POST /checkins enregistre le point et propose des métiers', async () => {
  const res = await call('POST', '/checkins', { answers: ANSWERS });
  assert.equal(res.status, 201);
  assert.equal(res.body.urgent, false);
  assert.equal(res.body.recommended[0].profession, 'psychologue');
});

test('POST /checkins déclenche l’aide urgente si la personne ne se sent pas en sécurité', async () => {
  const res = await call('POST', '/checkins', { answers: { ...ANSWERS, safe: 'non' } });
  assert.equal(res.status, 201);
  assert.equal(res.body.urgent, true);
  assert.ok(res.body.help.some((h) => h.number === '3114'));
});

test('POST /checkins refuse une réponse incorrecte (400)', async () => {
  const res = await call('POST', '/checkins', { answers: { ...ANSWERS, need: 'nimporte' } });
  assert.equal(res.status, 400);
});

test('POST /summaries crée la fiche', async () => {
  const res = await call('POST', '/summaries', { answers: ANSWERS, fields: { notes: 'Test' } });
  assert.equal(res.status, 201);
  assert.match(res.body.id, /^fiche-/);
  assert.equal(res.body.fields.notes, 'Test');
});

test('POST /summaries garde les sections de la fiche médicale et refuse un texte trop long', async () => {
  const ok = await call('POST', '/summaries', { answers: ANSWERS, fields: { motif: 'Consultation du post-partum.', histoire: 'Asthénie.', inconnu: 'x' } });
  assert.equal(ok.status, 201);
  assert.equal(ok.body.fields.motif, 'Consultation du post-partum.');
  assert.equal(ok.body.fields.inconnu, undefined);
  const long = await call('POST', '/summaries', { answers: ANSWERS, fields: { motif: 'x'.repeat(401) } });
  assert.equal(long.status, 400);
});

test('GET /professionals filtre par ville et par métier', async () => {
  const res = await call('GET', '/professionals?city=Lyon&profession=psychologue', null, null);
  assert.equal(res.status, 200);
  assert.ok(res.body.count >= 1);
  assert.ok(res.body.results.every((p) => p.city === 'Lyon' && p.profession === 'psychologue'));
});

test('POST /referrals renvoie le suivi à 7 jours (exemple du dossier)', async () => {
  const res = await call('POST', '/referrals', { checkinId: 'demo-12', profession: 'psychologue', city: 'Lyon' });
  assert.equal(res.status, 201);
  assert.equal(res.body.status, 'pending');
  assert.equal(res.body.followUpInDays, 7);
});

test('POST /followups enregistre la réponse au suivi', async () => {
  const ref = await call('POST', '/referrals', { profession: 'sage-femme', city: 'Lyon' });
  const res = await call('POST', '/followups', { referralId: ref.body.id, response: 'non' });
  assert.equal(res.status, 201);
  assert.equal(res.body.showAlternatives, true);
});

test('POST /chat répond selon le scénario', async () => {
  const res = await call('POST', '/chat', { message: 'Je ne sais pas qui appeler' });
  assert.equal(res.status, 200);
  assert.equal(res.body.category, 'orientation');
});

test('DELETE /me supprime les données (204)', async () => {
  const login = await call('POST', '/auth/login', { mode: 'guest' }, null);
  const res = await call('DELETE', '/me', null, login.body.token);
  assert.equal(res.status, 204);
});

test('chatbot : les quatre exemples du dossier (7.5)', () => {
  assert.equal(answer('Je ne sais pas qui appeler').category, 'orientation');
  assert.equal(answer('Que mettre dans ma fiche ?').category, 'fiche');
  assert.equal(answer('Est-ce que je fais une dépression ?').category, 'diagnostic');
  assert.equal(answer('Quel médicament prendre ?').category, 'medicament');
});

test('chatbot : la sécurité passe avant tout', () => {
  assert.equal(answer('Je veux en finir, quel médicament prendre ?').category, 'urgence');
  assert.equal(answer('Mon conjoint me frappe').category, 'urgence');
});

test('chatbot : ne confond pas « rh » et « rhume »', () => {
  assert.notEqual(answer('j ai un rhume').category, 'droits');
});

test('chatbot : les suggestions de la v1.1 ont une réponse dédiée', () => {
  assert.equal(answer('C’est remboursé ?').category, 'remboursement');
  assert.equal(answer('Mes droits au travail').category, 'droits');
  assert.equal(answer('Je me sens seule').category, 'solitude');
  assert.equal(answer('Trouver une sage-femme').category, 'recherche');
  assert.equal(answer('Je suis très stressée au travail').category, 'stress');
  assert.equal(answer('Je dors mal depuis des semaines').category, 'sommeil');
  assert.equal(answer('Qu’est-ce que vous proposez ?').category, 'accompagnements');
  assert.equal(answer('J’ai des règles très douloureuses').category, 'cycle');
  assert.equal(answer('Combien coûte le Premium ?').category, 'tarifs');
  assert.equal(answer('J’ai été agressée, comment porter plainte ?').category, 'violences');
  assert.equal(answer('Tu es une intelligence artificielle ?').category, 'assistant');
});

test('Seul le site WordPress peut appeler le chatbot depuis une autre adresse', async () => {
  const pre = await fetch(`${base}/chat`, { method: 'OPTIONS', headers: { origin: 'https://wpsandbox.wordpress.net', 'access-control-request-method': 'POST' } });
  assert.equal(pre.status, 204);
  assert.equal(pre.headers.get('access-control-allow-origin'), 'https://wpsandbox.wordpress.net');
  const other = await fetch(`${base}/chat`, { method: 'OPTIONS', headers: { origin: 'https://exemple.com' } });
  assert.equal(other.headers.get('access-control-allow-origin'), null);
  const me = await fetch(`${base}/me`, { method: 'OPTIONS', headers: { origin: 'https://playground.wordpress.net' } });
  assert.equal(me.headers.get('access-control-allow-origin'), null);
});
