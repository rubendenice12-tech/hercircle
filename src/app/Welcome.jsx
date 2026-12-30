// Accueil de l'application : tableau de bord interactif.
// Prochaine étape du Relais, humeur du jour, respiration, lectures conseillées, confidentialité.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useStore } from '../lib/store.jsx';
import Mood from '../components/Mood.jsx';
import Breathe from '../components/Breathe.jsx';
import { DEFAULT_SHORTCUTS, supportById, visibleSupports } from '../lib/supports.js';
import { useOpenSupport } from './Supports.jsx';
import { cycleStats } from './Cycle.jsx';

function greeting() {
  const h = new Date().getHours();
  if (h < 5) return 'Bonsoir';
  if (h < 18) return 'Bonjour';
  return 'Bonsoir';
}

function nextStep(state) {
  const pendingRef = state.referrals.find((r) => !r.followup || r.followup.response === 'plus-tard');
  if (!state.checkin) return { n: 0, eyebrow: 'Pour commencer', title: 'Faites le point en deux minutes', text: 'Cinq questions simples, sans compte. À la fin, vous saurez quels professionnels peuvent vous aider.', cta: 'Faire le point', to: '/app/point' };
  if (!state.fiche?.savedAt) return { n: 1, eyebrow: 'Étape 2 sur 4', title: 'Préparez votre fiche de rendez-vous', text: 'Une page avec votre situation et vos questions, pour ne rien oublier le jour J.', cta: 'Préparer ma fiche', to: '/app/fiche' };
  if (!state.referrals.length) return { n: 2, eyebrow: 'Étape 3 sur 4', title: 'Trouvez un professionnel', text: 'Des professionnels vérifiés près de chez vous, avec leurs tarifs et le remboursement.', cta: 'Voir les professionnels', to: `/app/professionnels?profession=${state.checkin.recommended[0]?.profession || ''}` };
  if (pendingRef) return { n: 3, eyebrow: 'Étape 4 sur 4', title: 'Une question vous attend', text: `Avez-vous obtenu un rendez-vous avec ${pendingRef.professional.name} ?`, cta: 'Répondre', to: '/app/rendez-vous' };
  return { n: 4, eyebrow: 'Relais terminé', title: 'Bravo, vous avez fait le chemin', text: 'Vous pouvez refaire le point à tout moment, ou continuer à suivre votre humeur.', cta: 'Lire une ressource', to: '/app/ressources' };
}

const RELAY = [
  ['Faire le point', '/app/point'],
  ['Ma fiche', '/app/fiche'],
  ['Un professionnel', '/app/professionnels'],
  ['Des nouvelles', '/app/rendez-vous'],
];

export default function Welcome() {
  const { state } = useStore();
  const [articles, setArticles] = useState([]);
  const step = nextStep(state);
  const open = useOpenSupport();
  const cyc = cycleStats(state.cycle?.periods || []);
  const visible = visibleSupports(state.settings.gentle);
  const pinnedIds = state.pinnedSupports?.length ? state.pinnedSupports : DEFAULT_SHORTCUTS;
  const shortcuts = pinnedIds.map(supportById).filter((s) => s && visible.includes(s)).slice(0, 6);
  const name = state.settings.name?.trim();

  useEffect(() => {
    api.resources(state.settings.gentle).then(setArticles).catch(() => setArticles([]));
  }, [state.settings.gentle]);

  const reason = state.answers?.reason;
  const suggested = articles
    .filter((a) => !state.readArticles.includes(a.id))
    .sort((a, b) => Number(b.tags.includes(reason)) - Number(a.tags.includes(reason)))
    .slice(0, 3);

  return (
    <div className="screen">
      <div className="hello">
        <div>
          <p className="eyebrow">{new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          <h1>{greeting()}{name ? ` ${name}` : ''} 👋</h1>
          <p className="muted">Votre espace santé : cycle, moral, rendez-vous, à votre rythme. Rien n’est obligatoire.</p>
        </div>
      </div>

      <div className="dash">
        <section className="card next span-6" aria-labelledby="next-title">
          <p className="eyebrow">{step.eyebrow}</p>
          <h2 id="next-title">{step.title}</h2>
          <p>{step.text}</p>
          <div className="row">
            <Link className="btn btn--lg" to={step.to}>{step.cta} →</Link>
            {state.checkin && <Link className="link-btn" to="/app/point">Refaire le point</Link>}
          </div>
        </section>

        <section className="card span-6 shortcuts" aria-labelledby="short-title">
          <div className="card__head">
            <h2 id="short-title" className="h3">{state.pinnedSupports?.length ? '★ Mes raccourcis' : 'De quoi avez-vous besoin ?'}</h2>
            <Link className="link-btn small" to="/app/accompagnements">Tous les accompagnements →</Link>
          </div>
          <div className="shortcut-grid">
            {shortcuts.map((s) => (
              <Link key={s.id} to={s.to} className="shortcut" onClick={() => open(s.id)}>
                <span aria-hidden="true">{s.emoji}</span>{s.title}
              </Link>
            ))}
          </div>
          {!state.pinnedSupports?.length && <p className="small muted" style={{ margin: '10px 0 0' }}>Épinglez vos accompagnements préférés avec ☆ dans la rubrique Accompagnements : ils apparaîtront ici.</p>}
        </section>

        <section className="card span-6" aria-labelledby="relay-title">
          <div className="card__head">
            <h2 id="relay-title" className="h3">Mon Relais</h2>
            <span className="badge">{Math.min(step.n, 4)} / 4</span>
          </div>
          <ol className="relay">
            {RELAY.map(([label, to], i) => (
              <li key={label} className={`${i < step.n ? 'done' : ''}${i === step.n ? ' current' : ''}`}>
                <Link to={to} aria-label={`${label}${i < step.n ? ' (fait)' : ''}`}>
                  <span className="relay__dot">{i < step.n ? '✓' : i + 1}</span>
                  {label}
                </Link>
              </li>
            ))}
          </ol>
        </section>

        <section className="card span-3 cycle-card" aria-labelledby="cycle-title">
          <h2 id="cycle-title" className="h3">Mon cycle</h2>
          {cyc.last ? (
            <p className="small" style={{ marginBottom: 0 }}><strong>Jour {cyc.day}</strong>. Prochaines règles estimées vers le {new Date(`${cyc.next}T12:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}.</p>
          ) : (
            <p className="small" style={{ marginBottom: 0 }}>Notez le début de vos règles : hercircle estime les suivantes. Gratuit, et vos dates restent sur votre appareil.</p>
          )}
          <div className="row"><Link className="btn btn--ghost btn--sm" to="/app/cycle">{cyc.last ? 'Ouvrir mon cycle' : 'Commencer le suivi'} →</Link></div>
        </section>

        <section className="card pma-card span-3" aria-labelledby="prem-title">
          <span className="pma-tag">{state.premium ? 'Activé' : 'Premium'}</span>
          <h2 id="prem-title" className="h3">{state.premium ? 'Votre Premium' : 'Aller plus loin'}</h2>
          <p className="small" style={{ marginBottom: 0 }}>Symptômes et bilans, fiche détaillée, compagnon IA 24 h/24. L’essentiel reste gratuit pour toutes.</p>
          <div className="row"><Link className="btn btn--ghost btn--sm" to="/app/premium">{state.premium ? 'Mon abonnement' : 'Découvrir le Premium'} →</Link></div>
        </section>

        <section className="card span-4"><Mood /></section>
        <section className="card span-2"><Breathe /></section>

        <section className="card span-3" aria-labelledby="read-title">
          <h2 id="read-title" className="h3">À lire pour vous</h2>
          <div className="mini-res">
            {suggested.length === 0 && <p className="small muted">Vous avez tout lu. Bravo !</p>}
            {suggested.map((a) => (
              <Link key={a.id} to={`/app/ressources?article=${a.id}`}>{a.title}<small>{a.readingMinutes} min</small></Link>
            ))}
          </div>
        </section>

        <section className="card span-3" aria-labelledby="priv-title">
          <h2 id="priv-title" className="h3">Votre vie privée</h2>
          <ul className="privacy">
            <li>Vos réponses restent sur votre appareil.</li>
            <li>Votre employeur ne voit rien.</li>
            <li>« Sortie rapide » ou 3 × Échap pour quitter.</li>
            <li>Tout effacer en un geste depuis le <Link to="/app/profil">profil</Link>.</li>
          </ul>
        </section>
      </div>

      <p className="note" style={{ marginTop: 20 }}>Prototype étudiant : les professionnels et les données affichés sont fictifs.</p>
    </div>
  );
}
