// Site vitrine (partie 7.3 et annexe J) : Accueil, Comment ça marche, Ressources,
// Entreprises et mutuelles, Professionnels, Tarifs, Contact.
import { useState } from 'react';
import { Link } from 'react-router-dom';

const NAV = [
  ['comment', 'Comment ça marche'],
  ['ressources', 'Ressources'],
  ['entreprises', 'Entreprises et mutuelles'],
  ['professionnels', 'Professionnels'],
  ['tarifs', 'Tarifs'],
  ['contact', 'Contact'],
];

const STEPS = [
  ['Faites le point', 'Cinq questions simples, à votre rythme.'],
  ['Préparez-vous', 'Une fiche d’une page, que vous modifiez comme vous voulez.'],
  ['Trouvez quelqu’un', 'Des professionnels vérifiés, avec leurs tarifs.'],
  ['Donnez des nouvelles', 'Un message discret sept jours après.'],
];

const FAQ = [
  ['Est-ce gratuit ?', 'L’orientation est gratuite. Le Premium ajoute des parcours complets, un suivi plus long et des groupes de parole.'],
  ['Dois-je créer un compte ?', 'Vous pouvez faire le point sans compte. Le compte sert à enregistrer votre fiche et à recevoir le message de suivi.'],
  ['Le chatbot peut-il me dire ce que j’ai ?', 'Non. Il donne des informations générales et vous aide à trouver un professionnel.'],
  ['Mon employeur peut-il voir mes réponses ?', 'Non. Il ne sait pas non plus si vous utilisez le service.'],
  ['Comment les professionnels sont-ils choisis ?', 'Nous vérifions leur identité et leur enregistrement. Le classement dépend de vos critères, pas de leur abonnement.'],
  ['Puis-je tout supprimer ?', 'Oui, depuis votre profil.'],
];

const PLANS = [
  { name: 'Gratuit', price: '0 €', for: 'Pour toutes', items: ['Faire le point', 'Fiche de rendez-vous', 'Annuaire de professionnels', 'Suivi à sept jours'], cta: 'Commencer', to: '/app' },
  { name: 'Premium', price: '7,99 € / mois', sub: 'ou 59,99 € / an', for: 'Pour aller plus loin', items: ['Parcours complets', 'Suivi plus long', 'Groupes de parole modérés'], cta: 'Essayer (paiement simulé)', to: '/app', featured: true },
  { name: 'Professionnels', price: '39 € / mois', for: 'Sages-femmes, psychologues…', items: ['Fiche vérifiée', 'Disponibilités', 'Aucune commission sur les consultations'], cta: 'Nous écrire', href: '#contact' },
  { name: 'Entreprises', price: 'Dès 3 000 €', sub: 'offre pilote', for: 'Employeurs et mutuelles', items: ['Accès offert aux salariées', 'Bilan anonyme', 'Guide RH'], cta: 'Recevoir le dossier', href: '#contact' },
];

function ContactForm() {
  const [sent, setSent] = useState(false);
  if (sent) {
    return <p className="success" role="status">Merci ! Ce site est un prototype étudiant : votre message n’a pas été envoyé ni enregistré.</p>;
  }
  return (
    <form className="contact-form" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
      <label className="field">
        <span>Vous êtes</span>
        <select defaultValue="particuliere">
          <option value="particuliere">Une utilisatrice</option>
          <option value="pro">Un ou une professionnelle de santé</option>
          <option value="entreprise">Une entreprise ou une mutuelle</option>
        </select>
      </label>
      <label className="field">
        <span>Votre message</span>
        <textarea rows={4} placeholder="Merci de ne pas écrire d’information médicale." maxLength={1000} required />
      </label>
      <button className="btn btn--primary">Envoyer</button>
      <p className="muted small">Prototype : aucun message n’est réellement envoyé.</p>
    </form>
  );
}

export default function Site() {
  const [menu, setMenu] = useState(false);

  return (
    <div className="site">
      <a className="skip" href="#contenu">Aller au contenu</a>
      <header className="site__top">
        <div className="wrap site__bar">
          <a href="#accueil" className="site__logo"><img src="/logo.png" alt="hercircle, accueil" /></a>
          <button className="site__burger" aria-expanded={menu} aria-controls="site-nav" onClick={() => setMenu((m) => !m)}>
            {menu ? 'Fermer' : 'Menu'}
          </button>
          <nav id="site-nav" className={`site__nav${menu ? ' site__nav--open' : ''}`} aria-label="Navigation du site">
            {NAV.map(([id, label]) => (
              <a key={id} href={`#${id}`} onClick={() => setMenu(false)}>{label}</a>
            ))}
            <Link className="btn btn--primary btn--sm" to="/app">Ouvrir l’application</Link>
          </nav>
        </div>
      </header>

      <main id="contenu">
        <section id="accueil" className="hero">
          <div className="wrap hero__grid">
            <div>
              <p className="eyebrow">PMA · Fausse couche · Après l’accouchement</p>
              <h1>Trouvez vers qui vous tourner.</h1>
              <p className="lead">hercircle vous aide à préparer votre rendez-vous, à trouver un professionnel et à ne pas rester seule ensuite.</p>
              <div className="row">
                <Link className="btn btn--primary btn--lg" to="/app/point">Faire le point gratuitement</Link>
                <a className="btn btn--ghost btn--lg" href="#comment">Voir comment ça marche</a>
              </div>
              <p className="muted small">Sans créer de compte. Vos réponses restent privées.</p>
            </div>
            <div className="hero__visual" aria-hidden="true">
              <div className="ring">
                <span className="dot dot--1" /><span className="dot dot--2" /><span className="dot dot--3" /><span className="dot dot--4" />
                <div className="ring__card">
                  <p className="ring__q">Vers qui me tourner ?</p>
                  <p className="ring__a">Psychologue · Lyon<br /><small>Remboursé · cette semaine</small></p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="comment" className="section">
          <div className="wrap">
            <p className="eyebrow">Comment ça marche</p>
            <h2>Le Relais, en quatre étapes</h2>
            <ol className="steps">
              {STEPS.map(([t, d], i) => (
                <li key={t}><span className="steps__n">{i + 1}</span><h3>{t}</h3><p>{d}</p></li>
              ))}
            </ol>
          </div>
        </section>

        <section className="section section--tint">
          <div className="wrap trust">
            <div><h3>Nous ne vendons pas vos données.</h3></div>
            <div><h3>Un professionnel ne peut pas payer pour apparaître plus haut.</h3></div>
            <div><h3>Notre chatbot ne remplace pas un médecin.</h3></div>
          </div>
        </section>

        <section id="ressources" className="section">
          <div className="wrap">
            <p className="eyebrow">Ressources</p>
            <h2>Des articles relus et datés</h2>
            <div className="cards3">
              <Link className="card card--link" to="/app/ressources?article=res-01"><h3>PMA : par où commencer ?</h3><p>Les premières démarches et les questions à poser.</p></Link>
              <Link className="card card--link" to="/app/ressources?article=res-02"><h3>Après une fausse couche : à qui en parler ?</h3><p>Votre peine est légitime. Voici vers qui vous tourner.</p></Link>
              <Link className="card card--link" to="/app/ressources?article=res-05"><h3>Vos droits au travail</h3><p>Absences, arrêt, confidentialité : les bases.</p></Link>
            </div>
          </div>
        </section>

        <section id="entreprises" className="section section--tint">
          <div className="wrap split">
            <div>
              <p className="eyebrow">Entreprises et mutuelles</p>
              <h2>Soutenir vos salariées, sans entrer dans leur vie privée</h2>
              <p>Vous offrez hercircle à vos salariées. Vous recevez un bilan anonyme et un guide RH. Vous ne savez jamais qui utilise le service, ni pourquoi.</p>
              <p><strong>Tarif du pilote : 3 000 €.</strong> Écrivez-nous pour recevoir le dossier de deux pages.</p>
              <a className="btn btn--primary" href="#contact">Découvrir l’offre pilote</a>
            </div>
            <ul className="checks">
              <li>Accès offert à toutes les salariées</li>
              <li>Bilan anonyme trimestriel</li>
              <li>Guide RH : PMA, fausse couche, retour de congé</li>
              <li>Aucune donnée individuelle transmise</li>
            </ul>
          </div>
        </section>

        <section id="professionnels" className="section">
          <div className="wrap split">
            <div>
              <p className="eyebrow">Professionnels</p>
              <h2>Recevez des patientes mieux préparées</h2>
              <p>Sages-femmes, psychologues, gynécologues : vos patientes arrivent avec une fiche d’une page qui résume leur besoin et leurs questions.</p>
              <p>Abonnement fixe de 39 € par mois. Aucune commission sur les consultations, aucun classement payant.</p>
              <a className="btn btn--ghost" href="#contact">Rejoindre l’annuaire</a>
            </div>
            <ul className="checks">
              <li>Identité et enregistrement vérifiés</li>
              <li>Vos tarifs et le remboursement affichés clairement</li>
              <li>Vos disponibilités mises à jour par vous</li>
            </ul>
          </div>
        </section>

        <section id="tarifs" className="section section--tint">
          <div className="wrap">
            <p className="eyebrow">Tarifs</p>
            <h2>L’orientation est gratuite</h2>
            <div className="plans">
              {PLANS.map((p) => (
                <div key={p.name} className={`plan${p.featured ? ' plan--featured' : ''}`}>
                  <h3>{p.name}</h3>
                  <p className="plan__for">{p.for}</p>
                  <p className="plan__price">{p.price}{p.sub && <small> {p.sub}</small>}</p>
                  <ul>{p.items.map((i) => <li key={i}>{i}</li>)}</ul>
                  {p.to ? <Link className={`btn ${p.featured ? 'btn--primary' : 'btn--ghost'}`} to={p.to}>{p.cta}</Link> : <a className="btn btn--ghost" href={p.href}>{p.cta}</a>}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section">
          <div className="wrap faq">
            <h2>Questions fréquentes</h2>
            {FAQ.map(([q, a]) => (
              <details key={q}><summary>{q}</summary><p>{a}</p></details>
            ))}
          </div>
        </section>

        <section id="contact" className="section section--tint">
          <div className="wrap split">
            <div>
              <p className="eyebrow">Contact</p>
              <h2>Écrivez-nous</h2>
              <p>Une question sur le service, l’offre entreprise ou l’annuaire ? Nous répondons sous deux jours ouvrés.</p>
            </div>
            <ContactForm />
          </div>
        </section>
      </main>

      <footer className="site__foot">
        <div className="wrap">
          <img src="/logo.png" alt="hercircle" className="foot-logo" />
          <p><strong>hercircle n’est pas un service d’urgence.</strong> En cas de danger immédiat, appelez le 15 ou le 112. Le 3114 est gratuit et ouvert jour et nuit.</p>
          <p className="muted small">Prototype réalisé dans le cadre de la SAE « Développement d’un projet digital », BUT Techniques de Commercialisation, IUT de Cannes, 2026-2027. Données fictives.</p>
        </div>
      </footer>
    </div>
  );
}
