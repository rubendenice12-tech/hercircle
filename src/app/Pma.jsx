// Écran « Parcours PMA » : la spécialité payante de hercircle.
// Le reste de l'application (faire le point, trouver un professionnel, prendre rendez-vous) reste gratuit.
// Prototype : l'activation est simulée, aucun paiement n'est demandé.
import { Link } from 'react-router-dom';
import { useStore, useToast } from '../lib/store.jsx';

const STEPS = [
  {
    t: 'Premiers rendez-vous',
    d: 'Bilan, examens, choix du centre. On prépare ensemble la première consultation : votre histoire, vos questions, ce que vous ressentez.',
    free: true,
  },
  {
    t: 'Traitement',
    d: 'Stimulation, injections, prises de sang et échographies rapprochées. Un calendrier pour s’y retrouver, et des repères pour concilier traitement et travail.',
  },
  {
    t: 'Ponction et transfert',
    d: 'Ce qui se passe ce jour-là, combien de temps cela dure, et les questions à poser à l’équipe du centre.',
  },
  {
    t: 'L’attente',
    d: 'Les deux semaines avant le résultat sont souvent les plus dures. Respiration guidée, groupe de parole et écoute d’une psychologue formée à la PMA.',
  },
  {
    t: 'Le résultat, et après',
    d: 'Quel que soit le résultat, vous n’êtes pas seule : soutien après un échec, préparation de la tentative suivante, ou décision de faire une pause.',
  },
];

const INCLUDED = [
  'Le calendrier complet des étapes',
  'Une fiche de questions pour chaque rendez-vous au centre',
  'Des psychologues et sages-femmes formés à la PMA',
  'Des groupes de parole PMA modérés',
  'Un espace à partager avec votre partenaire, si vous le souhaitez',
];

export default function Pma() {
  const { state, update } = useStore();
  const toast = useToast();
  const active = Boolean(state.pmaPlan);

  function activate() {
    update({ pmaPlan: { since: new Date().toISOString() } });
    toast('Parcours PMA activé (paiement simulé)');
  }
  function stop() {
    update({ pmaPlan: null });
    toast('Parcours PMA arrêté', 'info');
  }

  return (
    <div className="screen screen--narrow pma-page">
      <p className="eyebrow">Notre spécialité</p>
      <h1>Le parcours PMA, <em>accompagné</em></h1>
      <p className="lead">Une PMA dure souvent des mois. hercircle vous suit à chaque étape, pour que vous ne traversiez pas ce parcours seule.</p>
      {state.settings.gentle && (
        <p className="note">Mode doux activé : cette page parle de PMA et de grossesse. Vous pouvez la quitter à tout moment.</p>
      )}

      <section className="card pma-card" aria-labelledby="pma-offer">
        <span className="pma-tag">{active ? 'Activé' : '7,99 € / mois · 59,99 € / an'}</span>
        <h2 id="pma-offer" className="h3">{active ? 'Votre parcours PMA est activé' : 'Ce qui est inclus'}</h2>
        <ul className="pma-list">
          {INCLUDED.map((i) => <li key={i}>{i}</li>)}
        </ul>
        <div className="row">
          {active
            ? <button className="btn btn--ghost" onClick={stop}>Arrêter le parcours</button>
            : <button className="btn btn--primary" onClick={activate}>Activer le parcours (paiement simulé)</button>}
          <Link className="link-btn" to="/app/professionnels?theme=pma">Voir les professionnels formés à la PMA</Link>
        </div>
        <p className="small muted" style={{ margin: '12px 0 0' }}>Sans engagement, résiliable en ligne. Prototype étudiant : aucun paiement réel n’est demandé.</p>
      </section>

      <section className="card" aria-labelledby="pma-steps">
        <h2 id="pma-steps" className="h3">Les étapes accompagnées</h2>
        <ol className="pma__steps">
          {STEPS.map((s, i) => {
            const open = active || s.free;
            return (
              <li key={s.t}>
                <span className="pma__n">{i + 1}</span>
                <span>
                  <b>{s.t}</b>
                  {open
                    ? <p>{s.d}</p>
                    : <span className="pma-lock">🔒 Inclus dans le parcours PMA</span>}
                  {s.free && !active && <span className="pma-lock">Étape offerte, pour découvrir</span>}
                </span>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="card" aria-labelledby="pma-free">
        <h2 id="pma-free" className="h3">Ce qui reste gratuit, pour toutes</h2>
        <p>Faire le point, préparer votre fiche, trouver un professionnel et prendre rendez-vous : tout cela est gratuit, que vous soyez en parcours de PMA ou non.</p>
        <Link className="btn btn--ghost" to="/app/point">Faire le point gratuitement</Link>
      </section>
    </div>
  );
}
