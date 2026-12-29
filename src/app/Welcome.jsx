// Écran Bienvenue : promesse, confidentialité en trois phrases, « Commencer sans compte ».
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../lib/store.jsx';

export default function Welcome() {
  const { state } = useStore();
  const navigate = useNavigate();
  const started = Boolean(state.checkin);

  return (
    <div className="screen">
      <p className="eyebrow">Bienvenue</p>
      <h1>Trouvez vers qui vous tourner.</h1>
      <p className="lead">
        En quatre étapes, hercircle vous aide à faire le point, à préparer votre rendez-vous, à trouver un professionnel, puis prend de vos nouvelles.
      </p>

      <ul className="privacy">
        <li>Vos réponses restent sur votre appareil.</li>
        <li>Nous ne vendons pas vos données, et votre employeur ne voit rien.</li>
        <li>Vous pouvez tout supprimer depuis votre profil.</li>
      </ul>

      <div className="stack">
        <button className="btn btn--primary btn--lg" onClick={() => navigate('/app/point')}>
          {started ? 'Refaire le point' : 'Commencer sans compte'}
        </button>
        {started && (
          <Link className="btn btn--ghost" to="/app/fiche">Reprendre ma fiche</Link>
        )}
      </div>

      <ol className="steps-mini" aria-label="Les quatre étapes du Relais">
        <li className={state.checkin ? 'done' : ''}><span>1</span>Faire le point</li>
        <li className={state.fiche ? 'done' : ''}><span>2</span>Préparer ma fiche</li>
        <li className={state.referrals.length ? 'done' : ''}><span>3</span>Trouver un professionnel</li>
        <li className={state.referrals.some((r) => r.followup) ? 'done' : ''}><span>4</span>Donner des nouvelles</li>
      </ol>

      <p className="note">Prototype étudiant : les professionnels et les données affichés sont fictifs.</p>
    </div>
  );
}
