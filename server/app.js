// API hercircle (partie 7.7). Toutes les adresses sont préfixées par /api.
// Données fictives uniquement : aucun vrai patient, aucun vrai professionnel.
import express from 'express';
import { createRequire } from 'node:module';
import { createToken, requireUser, verifyPassword } from './lib/auth.js';
import { rateLimit } from './lib/rateLimit.js';
import { add, find, newId, removeSession } from './lib/store.js';
import { answer as chatAnswer } from './lib/chatbot.js';

const require = createRequire(import.meta.url);
const QUESTIONS = require('./data/questions.json');
const PROFESSIONALS = require('./data/professionals.json');
const RESOURCES = require('./data/resources.json');
let USERS = [];
try {
  USERS = require('./data/users.json');
} catch {
  USERS = []; // pas de compte de démonstration : seul le mode invité fonctionne
}

export const PROFESSIONS = {
  'sage-femme': 'Sage-femme',
  psychologue: 'Psychologue',
  gynecologue: 'Gynécologue',
  'medecin-generaliste': 'Médecin généraliste',
  psychiatre: 'Psychiatre',
};

const HELP_NUMBERS = [
  { number: '15', label: 'SAMU, urgence médicale' },
  { number: '17', label: 'Police secours, danger immédiat' },
  { number: '112', label: 'Numéro d’urgence européen' },
  { number: '114', label: 'Urgence par SMS' },
  { number: '3114', label: 'Prévention du suicide, gratuit, jour et nuit' },
  { number: '3919', label: 'Violences faites aux femmes, gratuit et anonyme' },
];

// Sections de la fiche acceptées, avec leur longueur maximale.
const FICHE_FIELDS = {
  patiente: 200, motif: 400, histoire: 1000, retentissement: 400, antecedents: 1000,
  alerte: 400, attentes: 400, parole: 600, questions: 1000,
  situation: 600, current: 300, notes: 1000, // anciennes versions de la fiche
};

// ---------- Validation ----------
class BadRequest extends Error {}

function pick(body, key, allowed) {
  const value = body?.[key];
  if (!allowed.includes(value)) throw new BadRequest(`Champ « ${key} » manquant ou incorrect`);
  return value;
}

function text(body, key, { max = 500, required = false } = {}) {
  const value = body?.[key];
  if (value === undefined || value === null || value === '') {
    if (required) throw new BadRequest(`Champ « ${key} » manquant`);
    return '';
  }
  if (typeof value !== 'string' || value.length > max) throw new BadRequest(`Champ « ${key} » incorrect`);
  return value.trim();
}

function validateAnswers(raw) {
  if (!raw || typeof raw !== 'object') throw new BadRequest('Champ « answers » manquant');
  const answers = {};
  for (const q of QUESTIONS) {
    answers[q.key] = pick(raw, q.key, q.options.map((o) => o.value));
  }
  return answers;
}

const labelOf = (key, value) =>
  QUESTIONS.find((q) => q.key === key)?.options.find((o) => o.value === value)?.label ?? value;

// ---------- Orientation ----------
export function recommend(answers) {
  const { reason, need } = answers;
  if (need === 'parler') return ['psychologue', ['autre', 'moral', 'menopause', 'violences'].includes(reason) ? 'medecin-generaliste' : 'sage-femme'];
  if (need === 'droits') return ['medecin-generaliste'];
  // Violences : le médecin peut soigner et rédiger un certificat ; la psychologue aide à s'en remettre.
  if (reason === 'violences') return ['medecin-generaliste', 'psychologue'];
  if (reason === 'regles') return ['gynecologue', 'sage-femme'];
  if (reason === 'moral') return ['psychologue', 'medecin-generaliste'];
  if (reason === 'menopause') return ['medecin-generaliste', 'gynecologue'];
  if (reason === 'pma') return ['gynecologue', 'sage-femme'];
  if (reason === 'perte') return ['sage-femme', 'gynecologue'];
  if (reason === 'post-partum') return ['sage-femme', 'medecin-generaliste'];
  return ['medecin-generaliste'];
}

export function summarize(answers) {
  const situation = {
    violences: 'Vous avez subi ou subissez des violences',
    regles: 'Vous vous posez des questions sur votre suivi gynécologique, vos règles ou votre contraception',
    moral: 'Vous traversez une période de stress, de fatigue ou de moral en baisse',
    menopause: 'Vous vous posez des questions sur la ménopause',
    pma: 'Vous avez un désir d’enfant ou vous êtes en parcours de PMA',
    perte: 'Vous avez vécu une fausse couche ou une perte',
    'post-partum': 'Vous vivez une grossesse ou l’après-accouchement',
    autre: 'Vous traversez une période difficile',
  }[answers.reason];
  const since = labelOf('since', answers.since).toLowerCase();
  const need = {
    comprendre: 'comprendre ce qui vous arrive',
    parler: 'parler à quelqu’un',
    'rendez-vous': 'trouver un rendez-vous',
    droits: 'connaître vos droits',
  }[answers.need];
  return `${situation}, et vous y pensez depuis ${since}. Vous avez surtout besoin de ${need}.`;
}

// ---------- Application ----------
export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '20kb' }));

  const api = express.Router();

  // Le site vitrine WordPress (servi par WordPress Playground) affiche le même chatbot :
  // seule cette adresse peut appeler l'API depuis un autre site, et seulement pour
  // ouvrir une session invitée et écrire au chatbot.
  const SITE_ORIGINS = ['https://playground.wordpress.net', 'https://wpsandbox.wordpress.net'];
  const CORS_PATHS = ['/auth/login', '/chat'];
  api.use((req, res, next) => {
    const origin = req.get('origin');
    if (!origin || !SITE_ORIGINS.includes(origin) || !CORS_PATHS.includes(req.path)) return next();
    res.set({
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'content-type, authorization',
      'Access-Control-Max-Age': '600',
      Vary: 'Origin',
    });
    if (req.method === 'OPTIONS') return res.status(204).end();
    next();
  });

  api.use(rateLimit({ windowMs: 60_000, max: 120 }));

  api.get('/health', (req, res) => res.json({ status: 'ok', data: 'fictives' }));

  // POST /auth/login : ouvrir une session (public, essais limités)
  api.post(
    '/auth/login',
    rateLimit({ windowMs: 15 * 60_000, max: 10, message: 'Trop d’essais, réessayez dans quelques minutes' }),
    (req, res) => {
      if (req.body?.mode === 'guest') {
        const session = createToken({ sid: newId('invitee'), role: 'user', guest: true });
        return res.status(201).json({ ...session, guest: true });
      }
      const email = text(req.body, 'email', { max: 120, required: true }).toLowerCase();
      const password = text(req.body, 'password', { max: 200, required: true });
      const user = USERS.find((u) => u.email === email);
      // Même message que l'e-mail existe ou non : ne rien révéler.
      if (!user || !verifyPassword(password, user.passwordHash)) {
        return res.status(401).json({ error: 'E-mail ou mot de passe incorrect' });
      }
      const session = createToken({ sid: user.id, role: 'user', guest: false });
      res.status(201).json({ ...session, guest: false, firstName: user.firstName });
    },
  );

  // POST /checkins : enregistrer « Mon point »
  api.post('/checkins', requireUser, (req, res) => {
    const answers = validateAnswers(req.body?.answers);
    const urgent = answers.safe === 'non';
    const checkin = add(req.user.sid, 'checkins', {
      id: newId('point'),
      answers,
      createdAt: new Date().toISOString(),
    });
    res.status(201).json({
      id: checkin.id,
      urgent,
      help: urgent ? HELP_NUMBERS : [],
      summary: summarize(answers),
      recommended: recommend(answers).map((p) => ({ profession: p, label: PROFESSIONS[p] })),
    });
  });

  // POST /summaries : créer la fiche
  api.post('/summaries', requireUser, (req, res) => {
    const answers = validateAnswers(req.body?.answers);
    // Fiche de consultation : sections rédigées en langage médical (voir src/lib/medical.js).
    const fields = {};
    for (const [key, max] of Object.entries(FICHE_FIELDS)) {
      const value = text(req.body?.fields, key, { max });
      if (value) fields[key] = value;
    }
    if (!fields.motif && !fields.situation) fields.situation = summarize(answers);
    const summary = add(req.user.sid, 'summaries', {
      id: newId('fiche'),
      checkinId: text(req.body, 'checkinId', { max: 40 }) || null,
      fields,
      createdAt: new Date().toISOString(),
    });
    res.status(201).json(summary);
  });

  // GET /professionals : chercher un professionnel (public)
  api.get('/professionals', (req, res) => {
    const city = String(req.query.city || '').trim().toLowerCase();
    const profession = String(req.query.profession || '');
    const theme = String(req.query.theme || '');
    const reimbursed = req.query.reimbursed === 'true';
    if (profession && !PROFESSIONS[profession]) throw new BadRequest('Métier inconnu');
    const results = PROFESSIONALS.filter(
      (p) =>
        (!city || p.city.toLowerCase().includes(city)) &&
        (!profession || p.profession === profession) &&
        (!theme || p.themes.includes(theme)) &&
        (!reimbursed || p.reimbursement !== 'Non remboursé'),
    )
      // Classement selon les critères seulement, jamais selon un abonnement payé.
      .sort((a, b) => a.price - b.price || a.name.localeCompare(b.name, 'fr'))
      .map((p) => ({ ...p, professionLabel: PROFESSIONS[p.profession], verified: true }));
    res.json({ count: results.length, results, cities: [...new Set(PROFESSIONALS.map((p) => p.city))] });
  });

  // GET /resources : articles relus et datés (complément au tableau 7.7)
  api.get('/resources', (req, res) => {
    const gentle = req.query.gentle === 'true';
    res.json(RESOURCES.filter((r) => !gentle || !r.pregnancyContent));
  });

  // POST /referrals : enregistrer une orientation
  api.post('/referrals', requireUser, (req, res) => {
    const profession = pick(req.body, 'profession', Object.keys(PROFESSIONS));
    const city = text(req.body, 'city', { max: 80, required: true });
    const professionalId = text(req.body, 'professionalId', { max: 20 });
    if (professionalId && !PROFESSIONALS.some((p) => p.id === professionalId)) {
      throw new BadRequest('Professionnel inconnu');
    }
    const referral = add(req.user.sid, 'referrals', {
      id: newId('ref'),
      checkinId: text(req.body, 'checkinId', { max: 40 }) || null,
      profession,
      city,
      professionalId: professionalId || null,
      status: 'pending',
      followUpInDays: 7,
      createdAt: new Date().toISOString(),
    });
    res.status(201).json({ id: referral.id, status: referral.status, followUpInDays: 7 });
  });

  // POST /followups : répondre au suivi
  api.post('/followups', requireUser, (req, res) => {
    const referralId = text(req.body, 'referralId', { max: 40, required: true });
    const response = pick(req.body, 'response', ['oui', 'non', 'plus-tard']);
    const referral = find(req.user.sid, 'referrals', referralId);
    if (referral) referral.status = response === 'oui' ? 'done' : response === 'non' ? 'blocked' : 'pending';
    const nextStep = {
      oui: 'Bravo pour cette démarche. Pensez à emporter votre fiche le jour du rendez-vous.',
      non: 'Ce n’est pas votre faute, les délais sont souvent longs. Voici d’autres professionnels disponibles plus vite.',
      'plus-tard': 'D’accord, nous vous reposerons la question dans quelques jours. Prenez votre temps.',
    }[response];
    const followup = add(req.user.sid, 'followups', {
      id: newId('suivi'),
      referralId,
      response,
      createdAt: new Date().toISOString(),
    });
    res.status(201).json({ id: followup.id, response, nextStep, showAlternatives: response === 'non' });
  });

  // POST /chat : échanger avec le chatbot
  api.post('/chat', requireUser, (req, res) => {
    const message = text(req.body, 'message', { max: 500, required: true });
    const reply = chatAnswer(message);
    add(req.user.sid, 'chat', { at: new Date().toISOString(), category: reply.category });
    res.json({ reply: reply.text, category: reply.category, actions: reply.actions || [] });
  });

  // DELETE /me : supprimer le compte et les données
  api.delete('/me', requireUser, (req, res) => {
    removeSession(req.user.sid);
    res.status(204).end();
  });

  api.use((req, res) => res.status(404).json({ error: 'Adresse inconnue' }));

  app.use('/api', api);

  // Erreurs : jamais d'information personnelle ni de détail technique dans la réponse.
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err instanceof BadRequest) return res.status(400).json({ error: err.message });
    if (err?.type === 'entity.parse.failed') return res.status(400).json({ error: 'Corps de requête illisible' });
    if (err?.type === 'entity.too.large') return res.status(400).json({ error: 'Requête trop volumineuse' });
    console.error('[api] erreur', err?.message);
    res.status(500).json({ error: 'Erreur du serveur' });
  });

  return app;
}
