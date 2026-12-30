// Onglet « Mon cycle » : suivi du cycle et des règles (gratuit), symptômes et bilan (Premium).
// Les dates restent sur l'appareil. Les prévisions sont des estimations, pas une méthode de contraception.
// Mode doux : les prévisions d'ovulation et la fenêtre de fertilité sont masquées (partie 1.2 du dossier).
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { todayKey, useStore, useToast } from '../lib/store.jsx';

const DAY = 86400000;
const parse = (k) => new Date(`${k}T12:00:00`);
const addDays = (k, n) => todayKey(new Date(parse(k).getTime() + n * DAY));
const diff = (a, b) => Math.round((parse(b) - parse(a)) / DAY);
const fmt = (k, o = { day: 'numeric', month: 'long' }) => parse(k).toLocaleDateString('fr-FR', o);

export const SYMPTOMS = ['Douleurs', 'Fatigue', 'Maux de tête', 'Ballonnements', 'Sautes d’humeur', 'Acné', 'Flux abondant', 'Insomnie'];

// Durée moyenne à partir des derniers cycles notés (28 jours par défaut).
export function cycleStats(periods) {
  const sorted = [...periods].sort();
  const gaps = sorted.slice(1).map((d, i) => diff(sorted[i], d)).filter((g) => g >= 18 && g <= 45).slice(-6);
  const length = gaps.length ? Math.round(gaps.reduce((a, b) => a + b, 0) / gaps.length) : 28;
  const last = sorted.at(-1) || null;
  const next = last ? addDays(last, length) : null;
  return { sorted, gaps, length, last, next, day: last ? diff(last, todayKey()) + 1 : null, irregular: gaps.length >= 3 && Math.max(...gaps) - Math.min(...gaps) > 9 };
}

export default function Cycle() {
  const { state, update } = useStore();
  const toast = useToast();
  const gentle = state.settings.gentle;
  const premium = !!state.premium;
  const cycle = state.cycle || { periods: [], symptoms: {} };
  const st = cycleStats(cycle.periods);
  const today = todayKey();
  const [date, setDate] = useState(today);
  const todaySymptoms = cycle.symptoms?.[today] || [];

  function addPeriod(e) {
    e.preventDefault();
    if (!date || date > today) return toast('Choisissez une date passée ou aujourd’hui', 'info');
    if (cycle.periods.includes(date)) return toast('Cette date est déjà notée', 'info');
    update((s) => ({ cycle: { ...s.cycle, periods: [...s.cycle.periods, date].sort().slice(-24) } }));
    toast('Début des règles noté sur votre appareil');
  }

  function removePeriod(d) {
    update((s) => ({ cycle: { ...s.cycle, periods: s.cycle.periods.filter((x) => x !== d) } }));
  }

  function toggleSymptom(sym) {
    update((s) => {
      const cur = s.cycle.symptoms?.[today] || [];
      const next = cur.includes(sym) ? cur.filter((x) => x !== sym) : [...cur, sym];
      return { cycle: { ...s.cycle, symptoms: { ...s.cycle.symptoms, [today]: next } } };
    });
  }

  // Calendrier du mois en cours : règles prévues, fenêtre estimée (masquée en mode doux).
  const now = new Date();
  const first = new Date(now.getFullYear(), now.getMonth(), 1);
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const offset = (first.getDay() + 6) % 7;
  const kind = (k) => {
    if (!st.last) return '';
    for (const start of [...st.sorted, st.next]) {
      if (!start) continue;
      const d = diff(start, k);
      if (d >= 0 && d < 5) return start === st.next ? 'predicted' : 'period';
    }
    if (!gentle && st.next) {
      const ov = addDays(st.next, -14);
      const d = diff(ov, k);
      if (d >= -3 && d <= 1) return 'fertile';
    }
    return '';
  };

  // Bilan (Premium) : symptômes les plus fréquents sur les 90 derniers jours.
  const recent = Object.entries(cycle.symptoms || {}).filter(([k]) => diff(k, today) <= 90).flatMap(([, v]) => v);
  const top = SYMPTOMS.map((s) => [s, recent.filter((x) => x === s).length]).filter(([, n]) => n).sort((a, b) => b[1] - a[1]).slice(0, 4);

  return (
    <div className="screen">
      <p className="eyebrow">Mon cycle</p>
      <h1>Suivre mon cycle et mes règles</h1>
      <p className="lead">Notez le premier jour de vos règles : hercircle estime les suivantes. Vos dates restent sur votre appareil.</p>
      {gentle && <p className="note">Mode doux activé : les prévisions d’ovulation et les rappels liés au cycle sont masqués.</p>}

      <div className="dash">
        <section className="card span-3 cycle-now" aria-labelledby="now-title">
          <h2 id="now-title" className="h3">Aujourd’hui</h2>
          {st.last ? (
            <>
              <p className="cycle-day"><strong>Jour {st.day}</strong> de votre cycle</p>
              <p>Prochaines règles estimées vers le <strong>{fmt(st.next, { weekday: 'long', day: 'numeric', month: 'long' })}</strong>
                {diff(today, st.next) >= 0 ? `, dans ${diff(today, st.next)} jour${diff(today, st.next) > 1 ? 's' : ''}.` : ' (en retard par rapport à l’estimation).'}</p>
              <p className="small muted">Cycle moyen : {st.length} jours{st.gaps.length ? ` (sur ${st.gaps.length} cycle${st.gaps.length > 1 ? 's' : ''})` : ' (valeur par défaut, en attendant vos dates)'}.</p>
            </>
          ) : (
            <p>Notez le début de vos dernières règles pour voir votre jour de cycle et la date estimée des prochaines.</p>
          )}
          <form onSubmit={addPeriod} className="cycle-form">
            <label>
              <span className="small">Premier jour des règles</span>
              <input type="date" value={date} max={today} onChange={(e) => setDate(e.target.value)} />
            </label>
            <button className="btn btn--primary">Noter</button>
          </form>
        </section>

        <section className="card span-3" aria-labelledby="cal-title">
          <div className="card__head">
            <h2 id="cal-title" className="h3">{now.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</h2>
          </div>
          <div className="cal" role="grid" aria-label="Calendrier du mois">
            {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => <span key={i} className="cal__h" aria-hidden="true">{d}</span>)}
            {Array.from({ length: offset }, (_, i) => <span key={`e${i}`} />)}
            {Array.from({ length: daysInMonth }, (_, i) => {
              const k = todayKey(new Date(now.getFullYear(), now.getMonth(), i + 1, 12));
              const c = kind(k);
              return <span key={k} className={`cal__d${c ? ` cal__d--${c}` : ''}${k === today ? ' cal__d--today' : ''}`} title={c === 'period' ? 'Règles' : c === 'predicted' ? 'Règles estimées' : c === 'fertile' ? 'Fenêtre de fertilité estimée' : ''}>{i + 1}</span>;
            })}
          </div>
          <ul className="cal-legend">
            <li><span className="cal__d cal__d--period" aria-hidden="true" /> Règles</li>
            <li><span className="cal__d cal__d--predicted" aria-hidden="true" /> Estimées</li>
            {!gentle && <li><span className="cal__d cal__d--fertile" aria-hidden="true" /> Fenêtre de fertilité estimée</li>}
          </ul>
        </section>

        <section className={`card span-6${premium ? '' : ' locked'}`} aria-labelledby="sym-title">
          <div className="card__head">
            <h2 id="sym-title" className="h3">Mes symptômes du jour</h2>
            <span className="pma-tag">{premium ? 'Premium' : 'Premium'}</span>
          </div>
          {premium ? (
            <>
              <div className="filter-chips" role="group" aria-label="Symptômes du jour">
                {SYMPTOMS.map((s) => <button key={s} className="chip" aria-pressed={todaySymptoms.includes(s)} onClick={() => toggleSymptom(s)}>{s}</button>)}
              </div>
              <h3 className="h3" style={{ fontSize: '1rem', marginTop: 12 }}>Mon bilan des 3 derniers mois</h3>
              {top.length ? (
                <ul className="bilan">{top.map(([s, n]) => <li key={s}><span>{s}</span><span className="bilan__bar" style={{ width: `${Math.min(100, n * 12)}%` }} /><span className="small muted">{n} jour{n > 1 ? 's' : ''}</span></li>)}</ul>
              ) : <p className="small muted">Votre bilan apparaîtra quand vous aurez noté quelques symptômes. Vous pourrez l’ajouter à votre fiche de rendez-vous.</p>}
              {st.irregular && <p className="note">Vos cycles varient beaucoup d’un mois à l’autre. Ce n’est pas forcément inquiétant, mais vous pouvez en parler à une sage-femme ou à un gynécologue.</p>}
            </>
          ) : (
            <>
              <p className="small">Avec le Premium, notez vos symptômes et votre humeur chaque jour, et obtenez un bilan à montrer à votre professionnel.</p>
              <Link className="btn btn--ghost btn--sm" to="/app/premium">Découvrir le Premium →</Link>
            </>
          )}
        </section>

        {st.sorted.length > 0 && (
          <section className="card span-6" aria-labelledby="hist-title">
            <h2 id="hist-title" className="h3">Mes dernières règles</h2>
            <ul className="cycle-hist">
              {[...st.sorted].reverse().slice(0, 6).map((d, i, arr) => (
                <li key={d}>
                  <span>{fmt(d, { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                  <span className="small muted">{arr[i + 1] ? `cycle de ${diff(arr[i + 1], d)} jours` : 'premier noté'}</span>
                  <button className="link-btn small" onClick={() => removePeriod(d)} aria-label={`Supprimer le ${fmt(d)}`}>Supprimer</button>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="card span-6">
          <h2 className="h3">Des règles très douloureuses ?</h2>
          <p className="small">Des douleurs qui vous empêchent d’aller en cours ou au travail ne sont pas « normales ». Elles méritent d’en parler, notamment pour chercher une endométriose.</p>
          <div className="filter-chips">
            <Link className="chip" to="/app/ressources?article=res-11">Lire « Règles douloureuses »</Link>
            <Link className="chip" to="/app/professionnels?profession=gynecologue">Trouver un gynécologue</Link>
            <Link className="chip" to="/app/professionnels?profession=sage-femme">Trouver une sage-femme</Link>
          </div>
        </section>
      </div>
      <p className="note" style={{ marginTop: 20 }}>Les dates estimées ne sont pas une méthode de contraception et ne remplacent pas l’avis d’un professionnel.</p>
    </div>
  );
}
