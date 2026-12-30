// Catalogue de tous les accompagnements proposés par hercircle.
// Il sert à la rubrique « Accompagnements », aux raccourcis de l'accueil et au menu.
// Chaque entrée renvoie directement vers l'onglet qui répond au besoin.

export const CATEGORIES = [
  { id: 'urgence', label: 'Tout de suite', hint: 'Quand ça ne peut pas attendre' },
  { id: 'parler', label: 'Parler à quelqu’un', hint: 'Professionnels, rendez-vous, groupes' },
  { id: 'quotidien', label: 'Aller mieux au quotidien', hint: 'Exercices, humeur, journal' },
  { id: 'comprendre', label: 'Comprendre', hint: 'Articles relus et vos droits' },
  { id: 'parcours', label: 'Parcours spécifiques', hint: 'PMA, après une perte, après l’accouchement' },
];

export const SUPPORTS = [
  // Tout de suite
  { id: 'aide', cat: 'urgence', emoji: '🆘', title: 'Besoin d’aide maintenant', text: 'Les numéros gratuits, jour et nuit, et votre plan de sécurité.', to: '/app/aide', keywords: 'urgence danger idées noires suicide violences appeler 3114 3919' },
  { id: 'respirer', cat: 'urgence', emoji: '🌬️', title: 'Je suis en pleine angoisse', text: 'Une respiration guidée d’une minute pour faire redescendre la pression.', to: '/app/exercices?ex=respiration', keywords: 'angoisse panique crise stress respirer calme' },

  // Parler à quelqu'un
  { id: 'point', cat: 'parler', emoji: '🧭', title: 'Je ne sais pas vers qui me tourner', text: 'Cinq questions, deux minutes : on vous dit quels professionnels peuvent vous aider.', to: '/app/point', keywords: 'orientation par où commencer perdue faire le point relais' },
  { id: 'psy', cat: 'parler', emoji: '💬', title: 'Parler à un ou une psychologue', text: 'Des psychologues vérifiés, certains remboursés avec Mon soutien psy.', to: '/app/professionnels?profession=psychologue', keywords: 'psychologue psy thérapie écoute parler' },
  { id: 'medecin', cat: 'parler', emoji: '🩺', title: 'Voir un médecin', text: 'Médecin généraliste ou psychiatre, pour faire le point sur votre santé.', to: '/app/professionnels?profession=medecin-generaliste', keywords: 'médecin généraliste psychiatre traitement arrêt' },
  { id: 'sage-femme', cat: 'parler', emoji: '🤍', title: 'Voir une sage-femme', text: 'Pour la grossesse, l’après-accouchement, la contraception et le suivi gynécologique.', to: '/app/professionnels?profession=sage-femme', keywords: 'sage-femme grossesse gynécologie contraception', sensitive: true },
  { id: 'rembourse', cat: 'parler', emoji: '💶', title: 'Un professionnel remboursé', text: 'Uniquement les professionnels pris en charge par l’Assurance maladie.', to: '/app/professionnels?reimbursed=true', keywords: 'remboursé gratuit sécu mon soutien psy argent prix' },
  { id: 'fiche', cat: 'parler', emoji: '📝', title: 'Préparer mon rendez-vous', text: 'Une fiche avec votre situation et vos questions, pour ne rien oublier.', to: '/app/fiche', keywords: 'fiche préparer questions rendez-vous oublier' },
  { id: 'rdv', cat: 'parler', emoji: '📅', title: 'Mes rendez-vous', text: 'Retrouvez les professionnels contactés et dites-nous si vous avez eu une réponse.', to: '/app/rendez-vous', keywords: 'rendez-vous suivi réponse rappel' },
  { id: 'groupes', cat: 'parler', emoji: '🫶', title: 'Échanger avec d’autres femmes', text: 'Des groupes de parole en petit comité, animés par une professionnelle.', to: '/app/groupes', keywords: 'groupe de parole seule isolée partager autres femmes' },

  // Aller mieux au quotidien
  { id: 'exercices', cat: 'quotidien', emoji: '🧘', title: 'Exercices pour souffler', text: 'Respiration, ancrage, relâchement, pause pensée : 2 à 5 minutes chacun.', to: '/app/exercices', keywords: 'exercice relaxation méditation stress anxiété calme' },
  { id: 'sommeil', cat: 'quotidien', emoji: '🌙', title: 'Je dors mal', text: 'Un rituel du soir en quelques étapes pour préparer le sommeil.', to: '/app/exercices?ex=soir', keywords: 'sommeil dormir insomnie nuit fatigue réveil' },
  { id: 'pensee', cat: 'quotidien', emoji: '💭', title: 'Une pensée tourne en boucle', text: 'Quatre questions pour prendre du recul sur une pensée difficile.', to: '/app/exercices?ex=pensee', keywords: 'pensée rumination boucle culpabilité recul' },
  { id: 'humeur', cat: 'quotidien', emoji: '📈', title: 'Suivre mon humeur', text: 'Un geste par jour, et votre mois en un coup d’œil.', to: '/app/humeur', keywords: 'humeur suivi moral courbe émotions' },
  { id: 'journal', cat: 'quotidien', emoji: '📓', title: 'Vider mon sac par écrit', text: 'Un journal privé avec des questions pour vous aider à écrire.', to: '/app/journal', keywords: 'journal écrire écriture gratitude vider mon sac' },

  // Comprendre
  { id: 'ressources', cat: 'comprendre', emoji: '📚', title: 'Tous les articles', text: 'Stress, sommeil, charge mentale, PMA… relus et datés.', to: '/app/ressources', keywords: 'articles lire ressources information' },
  { id: 'stress-art', cat: 'comprendre', emoji: '🌀', title: 'Stress et anxiété', text: 'Comprendre ce qui se passe, et quand demander de l’aide.', to: '/app/ressources?tag=stress', keywords: 'stress anxiété angoisse' },
  { id: 'travail', cat: 'comprendre', emoji: '💼', title: 'Épuisement et charge mentale', text: 'Reconnaître les signes, et vos droits au travail.', to: '/app/ressources?tag=travail', keywords: 'burn-out épuisement charge mentale travail droits arrêt employeur' },
  { id: 'moral', cat: 'comprendre', emoji: '🌧️', title: 'Moral en baisse', text: 'Tristesse qui dure, perte d’envie : les repères pour en parler.', to: '/app/ressources?tag=moral', keywords: 'déprime tristesse moral dépression envie' },

  // Parcours spécifiques
  { id: 'pma', cat: 'parcours', emoji: '🌱', title: 'Parcours PMA', text: 'Notre spécialité : un accompagnement à chaque étape du parcours.', to: '/app/pma', keywords: 'pma fiv insémination fertilité infertilité bébé enfant', badge: 'Spécialité' },
  { id: 'perte', cat: 'parcours', emoji: '🕊️', title: 'Après une perte de grossesse', text: 'Des professionnels qui savent écouter, et le mode doux.', to: '/app/professionnels?theme=perte', keywords: 'fausse couche perte deuil arrêt naturel' },
  { id: 'post-partum', cat: 'parcours', emoji: '👶', title: 'Après l’accouchement', text: 'Fatigue, baby blues, retour à la maison : on vous oriente.', to: '/app/professionnels?theme=post-partum', keywords: 'post-partum accouchement bébé baby blues maman', sensitive: true },
];

// Le mode doux masque ce qui parle de grossesse et de bébés.
export const visibleSupports = (gentle) => SUPPORTS.filter((s) => !gentle || !s.sensitive);
export const supportById = (id) => SUPPORTS.find((s) => s.id === id);

// Raccourcis proposés par défaut sur l'accueil, tant que l'utilisatrice n'a rien épinglé.
export const DEFAULT_SHORTCUTS = ['point', 'exercices', 'psy', 'journal'];
