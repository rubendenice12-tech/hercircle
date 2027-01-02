// Onglet « Exercices » : des outils courts pour souffler, à faire seule, à tout moment.
// Ils ne remplacent pas un professionnel. Chaque exercice se lance aussi depuis la rubrique Accompagnements (?ex=…).
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Breathe from '../components/Breathe.jsx';
import { useStore, useToast } from '../lib/store.jsx';
import { Pic } from '../components/Pic.jsx';

export const EXERCISES = [
  {
    id: 'respiration', emoji: '🌬️', title: 'Respiration guidée', minutes: 1, for: 'Angoisse, stress, avant un rendez-vous',
    intro: 'Expirer plus longtemps qu’on inspire aide le corps à se calmer. Suivez le cercle.',
    breathe: true,
  },
  {
    id: 'ancrage', emoji: '🖐️', title: 'Ancrage 5-4-3-2-1', minutes: 3, for: 'Quand les pensées s’emballent',
    intro: 'Revenir à ce qui vous entoure, avec vos cinq sens. Prenez le temps de chercher à chaque étape.',
    steps: [
      { t: '5 choses que vous voyez', d: 'Regardez autour de vous. Nommez-les dans votre tête : une couleur, un objet, une lumière…' },
      { t: '4 choses que vous touchez', d: 'Le tissu de vos vêtements, le sol sous vos pieds, vos mains l’une contre l’autre…' },
      { t: '3 choses que vous entendez', d: 'Un bruit proche, un bruit lointain, votre propre respiration.' },
      { t: '2 choses que vous sentez', d: 'Une odeur dans la pièce, sur vos mains, ou l’air qui entre par le nez.' },
      { t: '1 chose que vous goûtez', d: 'Le goût dans votre bouche, ou une gorgée d’eau.' },
      { t: 'Vous êtes ici', d: 'Remarquez comment vous vous sentez maintenant, même si c’est à peine différent.' },
    ],
  },
  {
    id: 'relachement', emoji: '💆', title: 'Relâcher les tensions', minutes: 4, for: 'Tension dans le corps, mâchoire serrée',
    intro: 'Contractez chaque zone 5 secondes, puis relâchez 10 secondes. Sans forcer, sans douleur.',
    steps: [
      { t: 'Les mains', d: 'Serrez les poings… puis ouvrez doucement les mains.', secs: 15 },
      { t: 'Les épaules', d: 'Montez les épaules vers les oreilles… puis laissez-les tomber.', secs: 15 },
      { t: 'Le visage', d: 'Plissez les yeux et serrez la mâchoire… puis relâchez, bouche entrouverte.', secs: 15 },
      { t: 'Le ventre', d: 'Rentrez le ventre… puis laissez-le se gonfler librement en respirant.', secs: 15 },
      { t: 'Les jambes et les pieds', d: 'Tendez les jambes et pointez les pieds… puis relâchez tout.', secs: 15 },
      { t: 'Tout le corps', d: 'Respirez lentement trois fois. Remarquez la différence.', secs: 20 },
    ],
  },
  {
    id: 'pensee', emoji: '💭', title: 'Pause pensée', minutes: 5, for: 'Une pensée qui tourne en boucle, la culpabilité',
    intro: 'Quatre questions pour prendre un peu de recul. Il n’y a pas de bonne réponse. Rien n’est envoyé.',
    write: true,
    steps: [
      { t: 'Quelle pensée vous pèse ?', d: 'Écrivez-la telle qu’elle vient. Par exemple : « Je n’y arriverai jamais. »', key: 'pensee' },
      { t: 'Qu’est-ce qui la rend vraie ? Qu’est-ce qui la contredit ?', d: 'Essayez de noter au moins une chose de chaque côté.', key: 'preuves' },
      { t: 'Que diriez-vous à une amie qui pense ça ?', d: 'On est souvent plus douce avec les autres qu’avec soi-même.', key: 'amie' },
      { t: 'Une pensée plus juste, ou une petite action', d: 'Par exemple : « C’est dur en ce moment, et je peux demander de l’aide. »', key: 'nouvelle' },
    ],
  },
  {
    id: 'soir', emoji: '🌙', title: 'Rituel du soir', minutes: 5, for: 'Difficultés à s’endormir, ruminations le soir',
    intro: 'Quelques gestes simples pour signaler au corps que la journée est finie. Cochez ce que vous faites ce soir.',
    checklist: [
      'Je pose mon téléphone 30 minutes avant de dormir',
      'Je baisse la lumière et la température de la chambre',
      'J’écris ce qui me trotte dans la tête, pour le laisser sur le papier',
      'Je fais la respiration guidée, allongée',
      'Si je ne dors pas après 20 minutes, je me lève et je fais quelque chose de calme',
    ],
  },
];

function Steps({ ex, onDone }) {
  const [i, setI] = useState(0);
  const [left, setLeft] = useState(ex.steps[0].secs || 0);
  const [answers, setAnswers] = useState({});
  const step = ex.steps[i];
  const last = i === ex.steps.length - 1;

  useEffect(() => setLeft(ex.steps[i].secs || 0), [i, ex]);
  useEffect(() => {
    if (!step.secs || left <= 0) return;
    const t = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
  }, [left, step.secs]);

  return (
    <div className="ex-steps">
      <div className="ex-progress" aria-hidden="true"><span style={{ width: `${((i + 1) / ex.steps.length) * 100}%` }} /></div>
      <p className="eyebrow">Étape {i + 1} sur {ex.steps.length}</p>
      <h3 className="ex-step__t" aria-live="polite">{step.t}</h3>
      <p>{step.d}</p>
      {step.secs ? <p className="ex-timer" aria-live="polite">{left > 0 ? `${left} s` : 'Quand vous êtes prête, passez à la suite.'}</p> : null}
      {ex.write && (
        <label>
          <span className="sr-only">{step.t}</span>
          <textarea rows={3} value={answers[step.key] || ''} onChange={(e) => setAnswers({ ...answers, [step.key]: e.target.value })} />
        </label>
      )}
      <div className="row">
        {i > 0 && <button className="btn btn--soft" onClick={() => setI(i - 1)}>← Précédent</button>}
        {!last && <button className="btn btn--primary" onClick={() => setI(i + 1)}>Suivant →</button>}
        {last && <button className="btn btn--primary" onClick={() => onDone(answers)}>Terminer</button>}
      </div>
    </div>
  );
}

function Checklist({ ex, onDone }) {
  const [done, setDone] = useState([]);
  return (
    <div>
      <ul className="ex-check">
        {ex.checklist.map((c) => (
          <li key={c}>
            <label className="check">
              <input type="checkbox" checked={done.includes(c)} onChange={() => setDone(done.includes(c) ? done.filter((x) => x !== c) : [...done, c])} />
              <span>{c}</span>
            </label>
          </li>
        ))}
      </ul>
      <div className="row">
        <Link className="btn btn--soft" to="/app/exercices?ex=respiration">Faire la respiration</Link>
        <button className="btn btn--primary" disabled={!done.length} onClick={() => onDone()}>C’est fait pour ce soir</button>
      </div>
    </div>
  );
}

export default function Exercises() {
  const { state, update } = useStore();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const ex = EXERCISES.find((e) => e.id === params.get('ex'));
  const [finished, setFinished] = useState(null);
  const counts = state.exercisesDone || {};

  useEffect(() => setFinished(null), [ex?.id]);

  function done(answers) {
    update((s) => ({ exercisesDone: { ...(s.exercisesDone || {}), [ex.id]: ((s.exercisesDone || {})[ex.id] || 0) + 1 } }));
    toast('Exercice terminé. Bravo d’avoir pris ce temps pour vous.');
    setFinished({ answers });
  }

  function saveToJournal() {
    const a = finished.answers || {};
    const text = EXERCISES.find((e) => e.id === 'pensee').steps.map((s) => (a[s.key] ? `${s.t}\n${a[s.key]}` : '')).filter(Boolean).join('\n\n');
    update((s) => ({ journal: [{ id: Date.now().toString(36), date: new Date().toISOString(), prompt: 'Pause pensée', text }, ...(s.journal || [])] }));
    toast('Enregistré dans votre journal, sur votre appareil');
    setFinished({ saved: true });
  }

  if (ex) {
    return (
      <div className="screen screen--narrow">
        <button className="link-btn" onClick={() => setParams({})}>← Tous les exercices</button>
        <p className="eyebrow" style={{ marginTop: 16 }}><Pic e={ex.emoji} /> {ex.minutes} min · {ex.for}</p>
        <h1>{ex.title}</h1>
        <p className="lead">{ex.intro}</p>
        <div className="card">
          {finished ? (
            <div className="ex-done">
              <div className="empty__icon" aria-hidden="true"><Pic e="🌸" /></div>
              <h2 className="h3">Merci d’avoir pris ce moment pour vous.</h2>
              <p>Comment vous sentez-vous ? Si rien ne change ou si c’est trop lourd, parler à quelqu’un peut vraiment aider.</p>
              <div className="row" style={{ justifyContent: 'center' }}>
                {ex.write && !finished.saved && Object.values(finished.answers || {}).some(Boolean) && <button className="btn btn--primary" onClick={saveToJournal}>Garder dans mon journal</button>}
                <button className="btn btn--soft" onClick={() => setFinished(null)}>Recommencer</button>
                <Link className="btn btn--ghost" to="/app/accompagnements">Autre accompagnement</Link>
              </div>
            </div>
          ) : ex.breathe ? (
            <Breathe />
          ) : ex.checklist ? (
            <Checklist ex={ex} onDone={() => done()} />
          ) : (
            <Steps key={ex.id} ex={ex} onDone={done} />
          )}
        </div>
        <p className="note">Ces exercices aident sur le moment. Ils ne remplacent pas un professionnel. En cas de détresse, utilisez « Besoin d’aide maintenant ».</p>
      </div>
    );
  }

  return (
    <div className="screen">
      <p className="eyebrow">Exercices</p>
      <h1>Quelques minutes pour vous</h1>
      <p className="lead">Des exercices courts, à faire où vous voulez. Choisissez selon ce que vous ressentez.</p>
      <ul className="ex-list">
        {EXERCISES.map((e) => (
          <li key={e.id}>
            <button className="ex-card" onClick={() => setParams({ ex: e.id })}>
              <span className="sup__emoji" aria-hidden="true"><Pic e={e.emoji} /></span>
              <span className="sup__body">
                <strong>{e.title}</strong>
                <small>{e.for}</small>
                <small className="ex-meta">{e.minutes} min{counts[e.id] ? ` · fait ${counts[e.id]} fois` : ''}</small>
              </span>
              <span className="sup__go" aria-hidden="true">→</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
