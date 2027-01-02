// Onglet « Violences » : les bons contacts et les démarches pour en parler et porter plainte.
// Violences physiques, sexuelles et psychologiques (y compris dans le couple). hercircle oriente :
// il ne remplace ni les urgences, ni les unités médico-judiciaires, ni les professionnels.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Pic } from '../components/Pic.jsx';

const CONTACTS = [
  { number: '17', label: 'Police secours', detail: 'Danger immédiat, jour et nuit' },
  { number: '112', label: 'Urgence', detail: 'Numéro d’urgence européen' },
  { number: '114', label: 'Par SMS', detail: 'Si vous ne pouvez pas parler', sms: true },
  { number: '3919', label: 'Violences Femmes Info', detail: 'Écoute et conseils, gratuit, anonyme, jour et nuit' },
  { number: '116 006', tel: '116006', label: 'France Victimes', detail: 'Aide aux victimes, gratuit, 7 jours sur 7' },
];

const STEPS = [
  { title: 'Se mettre en sécurité', text: 'Si vous êtes en danger, appelez le 17 ou le 112, ou envoyez un SMS au 114. Vous pouvez aussi vous réfugier chez une personne de confiance, ou dans un lieu public.' },
  { title: 'Consulter un médecin', text: 'Un médecin ou les urgences peuvent vous soigner et décrire vos blessures dans un certificat médical. Selon les circonstances, des prélèvements peuvent être faits. Le plus tôt est le mieux, mais n’y renoncez pas si quelques jours ont passé : des preuves peuvent rester utiles.' },
  { title: 'Garder des preuves', text: 'Photos des blessures, messages, courriels, témoignages, certificats : gardez tout. Si quelqu’un peut fouiller votre téléphone, confiez-les plutôt à Mémo de Vie, l’espace sécurisé et gratuit de France Victimes.', href: ['https://www.memo-de-vie.org', 'Ouvrir Mémo de Vie'] },
  { title: 'Porter plainte', text: 'Dans n’importe quel commissariat ou gendarmerie : ils ne peuvent pas refuser votre plainte. Vous pouvez aussi écrire au procureur de la République. Vous pouvez venir accompagnée, et demander une copie de votre plainte.' },
  { title: 'Être accompagnée', text: 'Une association d’aide aux victimes, une psychologue ou un médecin peut vous aider à décider de la suite, à votre rythme. Vous n’êtes pas obligée de tout faire le même jour.', link: ['/app/professionnels?theme=violences', 'Professionnels formés aux violences'] },
];

const KINDS = [
  ['Physiques', 'Coups, gifles, bousculades, étranglement, séquestration.'],
  ['Sexuelles', 'Viol, agression sexuelle, attouchements, rapports imposés, y compris dans le couple.'],
  ['Psychologiques', 'Insultes, humiliations, menaces, contrôle, isolement, chantage, harcèlement, y compris en ligne.'],
  ['Économiques', 'Privation d’argent, confiscation des papiers, interdiction de travailler.'],
];

export default function Violences() {
  const [open, setOpen] = useState(0);
  return (
    <div className="screen">
      <p className="eyebrow">Violences</p>
      <h1>Vous n’y êtes pour rien</h1>
      <p className="lead">Violences physiques, sexuelles ou psychologiques, dans le couple, la famille, au travail ou dans la rue : voici vers qui vous tourner et comment porter plainte, si vous le souhaitez.</p>

      <div className="dash">
        <section className="card span-3 help-urgent" aria-labelledby="vc-title">
          <h2 id="vc-title" className="h3">Appeler</h2>
          <ul className="help-list">
            {CONTACTS.map((h) => (
              <li key={h.number}>
                <a className="help-call" href={`${h.sms ? 'sms' : 'tel'}:${h.tel || h.number}`}>
                  <span className={`help-call__num${h.number.length > 5 ? ' help-call__num--long' : ''}`}>{h.number}</span>
                  <span><strong>{h.label}</strong><small>{h.detail}</small></span>
                </a>
              </li>
            ))}
          </ul>
          <p className="small muted">Par écrit : le tchat de la police et de la gendarmerie, anonyme, jour et nuit, sur <a href="https://arretonslesviolences.gouv.fr" target="_blank" rel="noopener noreferrer">arretonslesviolences.gouv.fr</a>.</p>
        </section>

        <section className="card span-3 vault-promo" aria-labelledby="vv-title">
          <h2 id="vv-title" className="h3"><Pic e="🔒" /> Garder des preuves en sécurité</h2>
          <p className="small">hercircle n’enregistre ni photo ni récit : un téléphone peut être fouillé. Mémo de Vie, l’espace gratuit de France Victimes, garde vos documents, photos et récits en ligne, protégés par un mot de passe.</p>
          <a className="btn btn--primary btn--sm" href="https://www.memo-de-vie.org" target="_blank" rel="noopener noreferrer">Ouvrir Mémo de Vie ↗</a>
          <p className="small muted" style={{ marginBottom: 0 }}>Quelqu’un surveille votre téléphone ? Utilisez « Sortie rapide » en haut de l’écran, ou appuyez 3 fois sur Échap.</p>
        </section>

        <section className="card span-6" aria-labelledby="vs-title">
          <h2 id="vs-title" className="h3">Les démarches, étape par étape</h2>
          <ol className="steps-acc">
            {STEPS.map((s, i) => (
              <li key={s.title} className={open === i ? 'on' : ''}>
                <button aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
                  <span className="relay__dot">{i + 1}</span>{s.title}
                </button>
                {open === i && (
                  <div className="steps-acc__body">
                    <p>{s.text}</p>
                    {s.link && <Link className="btn btn--soft btn--sm" to={s.link[0]}>{s.link[1]} →</Link>}
                    {s.href && <a className="btn btn--soft btn--sm" href={s.href[0]} target="_blank" rel="noopener noreferrer">{s.href[1]} ↗</a>}
                  </div>
                )}
              </li>
            ))}
          </ol>
          <Link className="link-btn" to="/app/ressources?article=res-13">Lire l’article complet sur les démarches →</Link>
        </section>

        <section className="card span-6" aria-labelledby="vk-title">
          <h2 id="vk-title" className="h3">Ce sont aussi des violences</h2>
          <dl className="kinds">
            {KINDS.map(([k, t]) => <div key={k}><dt>{k}</dt><dd>{t}</dd></div>)}
          </dl>
          <div className="row" style={{ marginBottom: 0 }}>
            <Link className="btn btn--soft btn--sm" to="/app/forum?salon=violences">Le salon du forum</Link>
            <Link className="btn btn--soft btn--sm" to="/app/groupes">Groupe de parole « Après des violences »</Link>
          </div>
        </section>
      </div>
      <p className="note" style={{ marginTop: 20 }}>hercircle oriente vers les bonnes structures. Il ne remplace ni les urgences, ni les unités médico-judiciaires, ni les professionnels de santé.</p>
    </div>
  );
}
