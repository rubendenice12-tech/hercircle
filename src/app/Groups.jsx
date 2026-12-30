// Onglet « Groupes de parole » : petits groupes en visio, animés par une professionnelle.
// Prototype : les groupes, les dates et les animatrices sont fictifs ; l'inscription est simulée.
import { Link } from 'react-router-dom';
import { useStore, useToast } from '../lib/store.jsx';

const GROUPS = [
  { id: 'stress', emoji: '🌀', title: 'Stress et anxiété', when: 'Mardi, 19 h – 20 h', host: 'animé par une psychologue', places: 8, text: 'Partager ce qui vous angoisse et repartir avec des outils simples.' },
  { id: 'charge', emoji: '💼', title: 'Charge mentale et épuisement', when: 'Jeudi, 12 h 30 – 13 h 30', host: 'animé par une psychologue du travail', places: 8, text: 'Travail, famille, tout porter : en parler sans être jugée.' },
  { id: 'seule', emoji: '🫶', title: 'Se sentir moins seule', when: 'Samedi, 10 h – 11 h', host: 'animé par une psychologue', places: 10, text: 'Pour celles qui ont l’impression que personne ne comprend.' },
  { id: 'perte', emoji: '🕊️', title: 'Après une perte de grossesse', when: 'Lundi, 20 h – 21 h', host: 'animé par une sage-femme', places: 6, text: 'Un espace doux pour parler de votre peine, à votre rythme.' },
  { id: 'post-partum', emoji: '👶', title: 'Les mois après l’accouchement', when: 'Mercredi, 14 h – 15 h', host: 'animé par une sage-femme', places: 8, text: 'Fatigue, émotions, couple : ce dont on parle peu.', sensitive: true },
  { id: 'pma', emoji: '🌱', title: 'Parcours PMA', when: 'Mardi et vendredi, 20 h – 21 h', host: 'animé par une psychologue formée à la PMA', places: 8, text: 'Entre deux rendez-vous, l’attente, les résultats : avec celles qui vivent la même chose.', pma: true },
];

export default function Groups() {
  const { state, update } = useStore();
  const toast = useToast();
  const mine = state.groups || [];
  const list = GROUPS.filter((g) => !state.settings.gentle || !g.sensitive);

  function toggle(g) {
    const was = mine.includes(g.id);
    update((s) => ({ groups: was ? (s.groups || []).filter((x) => x !== g.id) : [...(s.groups || []), g.id] }));
    toast(was ? 'Inscription annulée' : `Place réservée : ${g.title} (simulation)`, was ? 'info' : 'ok');
  }

  return (
    <div className="screen">
      <p className="eyebrow">Groupes de parole</p>
      <h1>Parler avec d’autres femmes</h1>
      <p className="lead">Des groupes de 6 à 10 personnes, en visio, animés par une professionnelle. Caméra facultative, prénom au choix. Gratuits, sauf le groupe PMA, compris dans le parcours PMA.</p>

      <ul className="group-list">
        {list.map((g) => {
          const joined = mine.includes(g.id);
          const locked = g.pma && !state.pmaPlan;
          return (
            <li key={g.id} className={`card group${joined ? ' group--on' : ''}`}>
              <div className="group__head">
                <span className="sup__emoji" aria-hidden="true">{g.emoji}</span>
                <div>
                  <h2 className="h3">{g.title}</h2>
                  <p className="small muted">{g.when} · {g.host}</p>
                </div>
              </div>
              <p>{g.text}</p>
              <div className="row" style={{ marginBottom: 0 }}>
                {locked ? (
                  <Link className="btn btn--ghost btn--sm" to="/app/pma">Inclus dans le parcours PMA →</Link>
                ) : (
                  <button className={`btn btn--sm ${joined ? 'btn--soft' : 'btn--primary'}`} aria-pressed={joined} onClick={() => toggle(g)}>
                    {joined ? '✓ Inscrite, annuler' : 'Réserver ma place'}
                  </button>
                )}
                <span className="small muted">{g.places - (joined ? 1 : 0) - 3} places restantes</span>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="note" style={{ marginTop: 20 }}>Prototype étudiant : les groupes, les horaires et les animatrices sont fictifs. L’inscription est simulée.</p>
    </div>
  );
}
