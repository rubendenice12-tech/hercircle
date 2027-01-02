// Onglet « Forum » : échanges entre femmes, modérés, gratuits (partie 1.2 et article 5 des conditions).
// Prototype : les sujets et les messages des autres membres sont fictifs. Vos messages restent sur votre appareil.
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useStore, useToast } from '../lib/store.jsx';

const ROOMS = {
  moral: 'Stress et moral',
  violences: 'Après des violences',
  cycle: 'Règles et cycle',
  endo: 'Endométriose et douleurs',
  enfant: 'Désir d’enfant et PMA',
  maman: 'Grossesse et après-accouchement',
  perte: 'Après une perte',
  menopause: 'Ménopause',
};
const SENSITIVE = ['enfant', 'maman'];
// Salons suggérés d'après la réponse « Qu'est-ce qui vous amène ? » de Mon point.
export const ROOM_FOR_REASON = { moral: 'moral', violences: 'violences', regles: 'endo', pma: 'enfant', 'post-partum': 'maman', perte: 'perte', menopause: 'menopause', autre: 'moral' };

const TOPICS = [
  { id: 't1', room: 'endo', author: 'Inès', ago: 'il y a 2 h', title: 'Diagnostic après 7 ans d’errance, je partage mon parcours', text: 'On m’a longtemps dit que c’était normal d’avoir mal. Si ça peut aider : notez vos douleurs, ça m’a aidée à être prise au sérieux.', replies: [{ author: 'Modératrice', mod: true, text: 'Merci Inès. Pour préparer votre rendez-vous, la fiche de hercircle peut reprendre vos notes.' }, { author: 'Maëlle', text: 'Merci, je me reconnais tellement. Je prends rendez-vous chez une sage-femme la semaine prochaine.' }], likes: 24 },
  { id: 't2', room: 'moral', author: 'Sarah', ago: 'il y a 5 h', title: 'Charge mentale : comment vous faites pour souffler ?', text: 'Entre le travail et la maison, j’ai l’impression de ne jamais m’arrêter. Vous avez des astuces ?', replies: [{ author: 'Julie', text: 'Un quart d’heure de marche seule le soir. Ça paraît bête mais ça change tout.' }], likes: 15 },
  { id: 't3', room: 'cycle', author: 'Léna', ago: 'hier', title: 'Cycle irrégulier depuis l’arrêt de la pilule', text: 'Ça fait 4 mois et mes cycles vont de 26 à 40 jours. C’est arrivé à d’autres ?', replies: [{ author: 'Modératrice', mod: true, text: 'Ce sujet mérite d’en parler à une sage-femme ou à un gynécologue : chaque situation est différente.' }], likes: 9 },
  { id: 't8', room: 'violences', author: 'Lou', ago: 'il y a 6 h', title: 'J’ai enfin osé en parler à quelqu’un', text: 'Après deux ans avec lui, j’ai appelé le 3919. Je n’ai pas encore porté plainte mais je me sens moins seule.', replies: [{ author: 'Modératrice', mod: true, text: 'Merci pour votre courage, Lou. La rubrique Violences détaille les démarches, à votre rythme. En cas de danger, le 17 ou le 112.' }, { author: 'Nora', text: 'C’est déjà un grand pas. Moi aussi j’ai commencé par un appel.' }], likes: 41 },
  { id: 't4', room: 'enfant', author: 'Clara', ago: 'hier', title: 'L’attente avant le résultat, deuxième tentative', text: 'Je compte les jours et je n’arrive à penser à rien d’autre. On se soutient ?', replies: [{ author: 'Anaïs', text: 'Je suis à J8, de tout cœur avec toi.' }], likes: 18 },
  { id: 't5', room: 'perte', author: 'Manon', ago: 'il y a 3 jours', title: 'Reprendre le travail après une fausse couche', text: 'Personne n’était au courant à part mon chef. Je redoute les questions.', replies: [{ author: 'Élodie', text: 'Tu n’as rien à expliquer. J’avais préparé une phrase toute faite, ça m’a soulagée.' }], likes: 21 },
  { id: 't6', room: 'menopause', author: 'Nathalie', ago: 'il y a 4 jours', title: 'Bouffées de chaleur la nuit, je ne dors plus', text: 'À 51 ans je découvre tout ça. Vous en avez parlé à votre médecin ?', replies: [], likes: 7 },
  { id: 't7', room: 'maman', author: 'Camille', ago: 'il y a 5 jours', title: 'Bébé de 3 mois et je pleure souvent', text: 'Tout le monde me dit que c’est le baby blues mais ça dure.', replies: [{ author: 'Modératrice', mod: true, text: 'Merci de l’avoir écrit. Quand la tristesse dure, une sage-femme ou un médecin peut vous écouter. Si vous êtes en danger, le 3114 répond jour et nuit.' }], likes: 30 },
];

export default function Forum() {
  const { state, update, toggleIn } = useStore();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const room = params.get('salon') || '';
  const openId = params.get('sujet');
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [newRoom, setNewRoom] = useState('moral');
  const [reply, setReply] = useState('');
  const [writing, setWriting] = useState(false);
  const gentle = state.settings.gentle;
  const rooms = Object.entries(ROOMS).filter(([k]) => !gentle || !SENSITIVE.includes(k));
  const suggestedRoom = ROOM_FOR_REASON[state.answers?.reason];
  const showSuggestion = suggestedRoom && !room && rooms.some(([k]) => k === suggestedRoom);

  const mine = state.forumPosts || [];
  const all = useMemo(() => [
    ...mine.filter((p) => !p.parent).map((p) => ({ ...p, mine: true, replies: mine.filter((r) => r.parent === p.id), likes: 0 })),
    ...TOPICS.map((t) => ({ ...t, replies: [...t.replies, ...mine.filter((r) => r.parent === t.id).map((r) => ({ ...r, mine: true }))] })),
  ].filter((t) => (!room || t.room === room) && (!gentle || !SENSITIVE.includes(t.room))), [mine, room, gentle]);

  const topic = openId && all.find((t) => t.id === openId);
  const pseudo = state.settings.name?.trim() || 'Vous';

  function publish(e) {
    e.preventDefault();
    if (!title.trim() || !text.trim()) return;
    const id = `m${Date.now().toString(36)}`;
    update((s) => ({ forumPosts: [{ id, room: newRoom, author: pseudo, ago: 'à l’instant', title: title.trim(), text: text.trim() }, ...(s.forumPosts || [])] }));
    setTitle(''); setText(''); setWriting(false);
    toast('Message publié (simulation : il reste sur votre appareil)');
  }

  function sendReply(e) {
    e.preventDefault();
    if (!reply.trim()) return;
    update((s) => ({ forumPosts: [...(s.forumPosts || []), { id: `r${Date.now().toString(36)}`, parent: topic.id, author: pseudo, text: reply.trim() }] }));
    setReply('');
    toast('Réponse publiée (simulation)');
  }

  if (topic) {
    const liked = state.forumLikes?.includes(topic.id);
    return (
      <div className="screen screen--narrow">
        <button className="link-btn" onClick={() => setParams(room ? { salon: room } : {})}>← Tous les sujets</button>
        <p className="eyebrow" style={{ marginTop: 16 }}>{ROOMS[topic.room]}</p>
        <h1>{topic.title}</h1>
        <article className="card post">
          <p className="small muted">{topic.author} · {topic.ago}</p>
          <p>{topic.text}</p>
          <button className="btn btn--soft btn--sm" aria-pressed={liked} onClick={() => toggleIn('forumLikes', topic.id)}>{liked ? '♥' : '♡'} Soutenir · {topic.likes + (liked ? 1 : 0)}</button>
        </article>
        <h2 className="h3">{topic.replies.length} réponse{topic.replies.length > 1 ? 's' : ''}</h2>
        <ul className="replies">
          {topic.replies.map((r, i) => (
            <li key={i} className={`card post${r.mod ? ' post--mod' : ''}`}>
              <p className="small muted">{r.author}{r.mod ? ' · équipe de modération' : ''}{r.mine ? ' · vous' : ''}</p>
              <p style={{ margin: 0 }}>{r.text}</p>
            </li>
          ))}
        </ul>
        <form className="card" onSubmit={sendReply}>
          <label>
            <span className="plan-label">Répondre avec bienveillance</span>
            <textarea rows={3} value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Votre message…" />
          </label>
          <button className="btn btn--primary btn--sm" style={{ marginTop: 8 }} disabled={!reply.trim()}>Publier</button>
        </form>
      </div>
    );
  }

  return (
    <div className="screen">
      <p className="eyebrow">Forum</p>
      <h1>Échanger entre femmes</h1>
      <p className="lead">Un forum gratuit et modéré, sous le prénom de votre choix. On y partage son vécu, pas de conseils de traitement.</p>

      <div className="row">
        <button className="btn btn--primary" onClick={() => setWriting((w) => !w)} aria-expanded={writing}>{writing ? 'Fermer' : 'Nouveau sujet'}</button>
      </div>
      {writing && (
        <form className="card" onSubmit={publish}>
          <label><span className="plan-label">Salon</span>
            <select value={newRoom} onChange={(e) => setNewRoom(e.target.value)}>{rooms.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
          </label>
          <label style={{ display: 'block', marginTop: 10 }}><span className="plan-label">Titre</span>
            <input value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} placeholder="En une phrase" />
          </label>
          <label style={{ display: 'block', marginTop: 10 }}><span className="plan-label">Message</span>
            <textarea rows={4} value={text} onChange={(e) => setText(e.target.value)} />
          </label>
          <p className="small muted">Évitez votre nom complet, votre ville ou le nom de vos soignants.</p>
          <button className="btn btn--primary btn--sm" disabled={!title.trim() || !text.trim()}>Publier</button>
        </form>
      )}

      {showSuggestion && (
        <p className="suggest">D’après votre point, le salon <button className="link-btn" onClick={() => setParams({ salon: suggestedRoom })}>« {ROOMS[suggestedRoom]} »</button> pourrait vous parler. Tous les salons restent ouverts.</p>
      )}
      <div className="filter-chips" role="group" aria-label="Salons" style={{ marginTop: 14 }}>
        <button className="chip" aria-pressed={!room} onClick={() => setParams({})}>Tous les salons</button>
        {rooms.map(([k, l]) => <button key={k} className="chip" aria-pressed={room === k} onClick={() => setParams(room === k ? {} : { salon: k })}>{l}</button>)}
      </div>

      <ul className="topic-list">
        {all.map((t) => (
          <li key={t.id}>
            <button className="topic" onClick={() => setParams({ ...(room ? { salon: room } : {}), sujet: t.id })}>
              <span className="topic__room">{ROOMS[t.room]}</span>
              <strong>{t.title}</strong>
              <small>{t.author}{t.mine ? ' (vous)' : ''} · {t.ago} · {t.replies.length} réponse{t.replies.length > 1 ? 's' : ''} · ♥ {t.likes + (state.forumLikes?.includes(t.id) ? 1 : 0)}</small>
            </button>
          </li>
        ))}
      </ul>

      <section className="card" style={{ marginTop: 20 }}>
        <h2 className="h3">Les règles du forum</h2>
        <ul className="pma-list" style={{ marginBottom: 0 }}>
          <li>Les propos haineux, la vente de produits et les conseils de traitement sont interdits.</li>
          <li>Une modératrice peut retirer un message, et elle explique pourquoi.</li>
          <li>Le forum ne remplace pas un professionnel. En cas de danger, utilisez « Besoin d’aide maintenant ».</li>
        </ul>
      </section>
      <p className="note" style={{ marginTop: 16 }}>Prototype étudiant : les sujets et les membres sont fictifs. Vos messages restent sur votre appareil.</p>
    </div>
  );
}
