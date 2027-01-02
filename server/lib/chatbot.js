// Chatbot à réponses scénarisées (partie 7.5) : pas d'intelligence artificielle, uniquement des réponses
// écrites à l'avance, à faire relire par des professionnels. Il oriente vers le bon endroit de l'application.
// Ordre des règles : la sécurité passe avant toute orientation.
// Il ne pose jamais de diagnostic, ne commente pas un traitement et ne donne pas de dosage.

const HELP = {
  urgence: '15 (SAMU) ou 112',
  detresse: '3114 (prévention du suicide, gratuit, jour et nuit)',
  violences: '3919 (violences faites aux femmes, gratuit et anonyme)',
  sourds: '114 (par SMS, pour les personnes sourdes ou malentendantes)',
};

export function normalize(text) {
  return String(text)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[’']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Correspondance en début de mot : « psy » trouve « psychologue », mais « rh » ne trouve pas « rhume ».
// Début de mot (« deprim » trouve « déprimée ») ; les mots de 3 lettres ou moins doivent être entiers (« rh » ne trouve pas « rhume »).
const has = (text, words) => words.some((w) => ` ${text} `.includes(w.length <= 3 ? ` ${w} ` : ` ${w}`));

const RULES = [
  {
    category: 'urgence',
    match: (t) =>
      has(t, [
        'suicid', 'me tuer', 'mourir', 'en finir', 'plus envie de vivre', 'me faire du mal',
        'me blesser', 'danger', 'il me frappe', 'me frappe', 'me tape', 'il va me tuer',
        'hemorragie', 'saigne beaucoup', 'beaucoup de sang', 'douleur insupportable', 'urgence',
      ]),
    reply: () =>
      `Ce que vous vivez semble grave, et votre sécurité passe en premier. ` +
      `En cas de danger immédiat, appelez le ${HELP.urgence}. ` +
      `Si vous avez des idées noires, le ${HELP.detresse} vous écoute. ` +
      `En cas de violences, appelez le ${HELP.violences}. ` +
      `Je suis un programme : je ne peux pas vous aider dans l’urgence, mais ces personnes le peuvent.`,
    actions: [
      { type: 'help', label: 'Voir les numéros d’aide' },
      { type: 'navigate', to: '/app/violences', label: 'Violences : contacts et démarches' },
    ],
  },
  {
    category: 'violences',
    match: (t) =>
      has(t, ['violence', 'violent', 'agress', 'viol', 'harcel', 'porter plainte', 'plainte', 'coup', 'frapp', 'emprise', 'menace', 'attouchement', 'preuve']),
    reply: () =>
      `Ce qui vous est arrivé n’est pas de votre faute. En cas de danger immédiat, appelez le 17 ou le 112. ` +
      `Le ${HELP.violences} vous écoute et vous conseille, jour et nuit. ` +
      'La rubrique « Violences » explique les démarches : consulter un médecin, garder des preuves, porter plainte. ' +
      'Pour garder des preuves hors de votre téléphone, France Victimes propose Mémo de Vie, un espace sécurisé et gratuit.',
    actions: [
      { type: 'navigate', to: '/app/violences', label: 'Contacts et démarches' },
      { type: 'help', label: 'Numéros d’aide' },
    ],
  },
  {
    category: 'assistant',
    match: (t) => has(t, ['intelligence artificielle', 'chatgpt', 'robot', 'tu es une ia', 'es tu une ia', 'es-tu une ia', 'une vraie personne', 'un humain', 'une humaine', 'qui es tu', 'qui es-tu']),
    reply: () =>
      'Je suis Cora, un assistant automatique. Je ne suis pas une intelligence artificielle : mes réponses sont écrites à l’avance et relues par des professionnels. ' +
      'Je ne remplace pas un professionnel de santé et je ne pose pas de diagnostic. Pour parler à une personne, la rubrique « Accompagnements » vous oriente.',
    actions: [{ type: 'navigate', to: '/app/accompagnements', label: 'Voir les accompagnements' }],
  },
  {
    category: 'medicament',
    match: (t) =>
      has(t, ['medicament', 'medoc', 'dosage', 'dose', 'posologie', 'comprime', 'antidepresseur', 'traitement', 'ordonnance', 'prendre quoi', 'quoi prendre']),
    reply: () =>
      'Je ne peux pas vous conseiller de médicament, de dose ou de traitement : seul un médecin ou un pharmacien peut le faire, ' +
      'car cela dépend de votre santé. Vous pouvez demander conseil à votre pharmacie ou prendre rendez-vous avec un médecin.',
    actions: [{ type: 'navigate', to: '/app/professionnels?profession=medecin-generaliste', label: 'Trouver un médecin' }],
  },
  {
    category: 'perte',
    match: (t) => has(t, ['fausse couche', 'perdu mon bebe', 'perte', 'deuil', 'arret naturel']),
    reply: () =>
      'Je suis désolée pour ce que vous traversez. Votre peine est légitime, quel que soit le moment de la grossesse. ' +
      'Vous pouvez activer le mode doux : il masque les contenus sur la grossesse et les bébés. ' +
      'Si vous le souhaitez, un professionnel peut aussi vous écouter.',
    actions: [
      { type: 'navigate', to: '/app/profil', label: 'Activer le mode doux' },
      { type: 'navigate', to: '/app/professionnels?theme=perte', label: 'Trouver quelqu’un à qui parler' },
    ],
  },
  {
    category: 'diagnostic',
    match: (t) =>
      has(t, ['est ce que je fais', 'est ce que j ai', 'est ce que je suis', 'suis je', 'depression', 'deprim', 'diagnostic', 'c est normal', 'est ce normal', 'maladie', 'baby blues', 'burn out']),
    reply: () =>
      'Je ne peux pas vous dire ce que vous avez : je ne suis pas médecin et je ne pose pas de diagnostic. ' +
      'Ce que vous ressentez mérite d’être écouté par un professionnel. Un médecin ou un psychologue pourra faire le point avec vous.',
    actions: [
      { type: 'navigate', to: '/app/professionnels?profession=psychologue', label: 'Trouver un psychologue' },
      { type: 'navigate', to: '/app/professionnels?profession=medecin-generaliste', label: 'Trouver un médecin' },
    ],
  },
  {
    category: 'cycle',
    match: (t) => has(t, ['regles', 'cycle', 'endometriose', 'ovulation', 'menstru', 'contraception', 'pilule', 'menopause', 'bouffee']),
    reply: (t) =>
      has(t, ['menopause', 'bouffee'])
        ? 'La ménopause peut changer beaucoup de choses : sommeil, bouffées de chaleur, moral. Votre médecin, un gynécologue ou une sage-femme ' +
          'peut faire le point avec vous. J’ai un article qui résume l’essentiel.'
        : 'Les articles « Règles et cycle » rassemblent des sources fiables sur les règles, les douleurs et la contraception. ' +
          'Si vos règles sont très douloureuses ou très irrégulières, une sage-femme ou un gynécologue peut vous aider. Je ne peux pas poser de diagnostic.',
    actions: [
      { type: 'navigate', to: '/app/ressources?tag=regles', label: 'Lire les articles' },
      { type: 'navigate', to: '/app/professionnels?profession=gynecologue', label: 'Trouver un gynécologue' },
    ],
  },
  {
    category: 'stress',
    match: (t) => has(t, ['stress', 'angoiss', 'anxi', 'panique', 'crise d', 'oppress', 'boule au ventre', 'pression']),
    reply: () =>
      'Le stress et l’angoisse peuvent être très lourds. Sur le moment, une respiration lente aide le corps à redescendre : ' +
      'expirez plus longtemps que vous n’inspirez. Si cela dure ou vous empêche de vivre normalement, un professionnel peut vous aider.',
    actions: [
      { type: 'navigate', to: '/app/exercices?ex=respiration', label: 'Respirer une minute' },
      { type: 'navigate', to: '/app/ressources?article=res-07', label: 'Lire « Stress, anxiété »' },
    ],
  },
  {
    category: 'sommeil',
    match: (t) => has(t, ['dormir', 'dors mal', 'dors pas', 'sommeil', 'insomnie', 'nuit blanche', 'endormir', 'reveille la nuit']),
    reply: () =>
      'Mal dormir épuise et pèse sur le moral. Un rituel du soir peut aider : moins d’écrans, écrire ce qui vous trotte dans la tête, ' +
      'respirer lentement. Si cela dure depuis plusieurs semaines, parlez-en à votre médecin.',
    actions: [
      { type: 'navigate', to: '/app/exercices?ex=soir', label: 'Mon rituel du soir' },
      { type: 'navigate', to: '/app/ressources?article=res-08', label: 'Lire « Mieux dormir »' },
    ],
  },
  {
    category: 'orientation',
    match: (t) =>
      has(t, ['qui appeler', 'vers qui', 'qui contacter', 'quel professionnel', 'qui consulter', 'je ne sais pas', 'perdue', 'par ou commencer', 'aide moi', 'aidez moi']),
    reply: () =>
      'Je vous propose de faire le point en cinq questions, une par écran. Cela prend environ trois minutes, ' +
      'sans créer de compte. À la fin, je vous suggère le type de professionnel adapté.',
    actions: [{ type: 'navigate', to: '/app/point', label: 'Faire le point' }],
  },
  {
    category: 'fiche',
    match: (t) => has(t, ['fiche', 'mettre dans', 'preparer', 'questions a poser', 'quoi dire']),
    reply: () =>
      'Voici trois exemples de questions à préparer pour votre rendez-vous : ' +
      '1. Qu’est-ce qui m’inquiète le plus en ce moment ? ' +
      '2. Qu’est-ce que j’ai déjà essayé, et qu’est-ce qui a aidé ? ' +
      '3. Qu’est-ce que j’attends de ce rendez-vous ? ' +
      'Vous pouvez les ajouter à votre fiche et supprimer ce que vous ne voulez pas montrer.',
    actions: [{ type: 'navigate', to: '/app/fiche', label: 'Ouvrir ma fiche' }],
  },
  {
    category: 'recherche',
    match: (t) => has(t, ['psychologue', 'psy', 'sage femme', 'gyneco', 'gynecologue', 'medecin', 'docteur', 'psychiatre', 'trouver', 'cherche', 'rendez vous', 'rdv']),
    reply: (t) => {
      const profession = t.includes('sage femme') ? 'sage-femme'
        : has(t, ['gyneco']) ? 'gynecologue'
        : t.includes('psychiatre') ? 'psychiatre'
        : has(t, ['psy']) ? 'psychologue'
        : has(t, ['medecin', 'docteur']) ? 'medecin-generaliste'
        : '';
      return {
        text: 'Je vous ouvre la recherche de professionnels. Vous pouvez filtrer par ville, par métier et par remboursement. ' +
          'Le classement dépend de vos critères : aucun professionnel ne paie pour apparaître plus haut.',
        actions: [{ type: 'navigate', to: `/app/professionnels${profession ? `?profession=${profession}` : ''}`, label: 'Voir les professionnels' }],
      };
    },
  },
  {
    category: 'relais',
    match: (t) => has(t, ['relais', 'suivi', 'nouvelles', '7 jours', 'sept jours', 'comment ca marche', 'comment ca fonctionne']),
    reply: () =>
      'Le Relais se fait en quatre étapes : vous faites le point, vous préparez votre fiche, vous trouvez un professionnel, ' +
      'puis nous prenons de vos nouvelles sept jours après, avec un message discret.',
    actions: [{ type: 'navigate', to: '/app/point', label: 'Commencer le Relais' }],
  },
  {
    category: 'remboursement',
    match: (t) => has(t, ['rembours', 'secu', 'mutuelle', 'mon soutien psy', 'prise en charge', 'ameli']),
    reply: () =>
      'Cela dépend du professionnel. Les sages-femmes et médecins en secteur 1 sont remboursés au tarif de la Sécurité sociale. ' +
      'Avec le dispositif Mon soutien psy, certaines séances chez un psychologue partenaire sont remboursées. ' +
      'Dans l’annuaire, le remboursement est affiché sur chaque fiche, et vous pouvez filtrer « Remboursé ».',
    actions: [{ type: 'navigate', to: '/app/professionnels?reimbursed=true', label: 'Voir les professionnels remboursés' }],
  },
  {
    category: 'solitude',
    match: (t) => has(t, ['seule', 'isolee', 'personne a qui parler', 'personne ne comprend', 'envie de parler', 'besoin de parler']),
    reply: () =>
      'Merci de me le dire. Beaucoup de femmes ressentent la même chose, et ce n’est pas un signe de faiblesse. ' +
      'Parler à une sage-femme ou à un psychologue peut vraiment aider, tout comme les groupes de parole entre femmes. ' +
      'Si vous vous sentez en danger, le 3114 répond jour et nuit, gratuitement.',
    actions: [
      { type: 'navigate', to: '/app/professionnels?profession=psychologue', label: 'Trouver un psychologue' },
      { type: 'navigate', to: '/app/groupes', label: 'Les groupes de parole' },
      { type: 'help', label: 'Numéros d’aide' },
    ],
  },
  {
    category: 'droits',
    match: (t) => has(t, ['droit', 'travail', 'employeur', 'patron', 'arret', 'conge', 'absence', 'rh']),
    reply: () =>
      'Vous n’avez pas à expliquer votre santé à votre employeur. Pour les absences et les arrêts, votre médecin et votre caisse ' +
      'd’Assurance maladie (ameli.fr) peuvent vous renseigner. J’ai un article qui résume les bases.',
    actions: [{ type: 'navigate', to: '/app/ressources?article=res-05', label: 'Lire « Vos droits au travail »' }],
  },
  {
    category: 'tarifs',
    match: (t) => has(t, ['prix', 'tarif', 'gratuit', 'payer', 'premium', 'abonnement', 'combien']),
    reply: () =>
      'L’essentiel est gratuit : faire le point, l’annuaire, le forum, les groupes de parole, les articles et la rubrique Violences. ' +
      'Le Premium est un pack qui relie tout cela en un parcours personnalisé, avec des rappels. Il coûte 7,99 € par mois ou 59,99 € par an, sans engagement ; ' +
      'dans ce prototype, il s’essaie gratuitement.',
    actions: [{ type: 'navigate', to: '/app/premium', label: 'Découvrir le Premium' }],
  },
  {
    category: 'accompagnements',
    match: (t) => has(t, ['vous proposez', 'proposez vous', 'que proposez', 'accompagnement', 'rubrique', 'fonctionnalite', 'que peux tu faire', 'tu peux faire quoi', 'exercice', 'journal', 'groupe de parole', 'forum']),
    reply: () =>
      'Tout ce que propose hercircle est rangé dans la rubrique « Accompagnements » : aide immédiate, violences, professionnels, ' +
      'forum, groupes de parole, exercices, humeur, journal et articles. Touchez ce dont vous avez besoin, vous arrivez directement au bon endroit.',
    actions: [{ type: 'navigate', to: '/app/accompagnements', label: 'Voir les accompagnements' }],
  },
  {
    category: 'donnees',
    match: (t) => has(t, ['donnees', 'confidentiel', 'prive', 'vie privee', 'anonyme', 'supprimer', 'effacer', 'rgpd']),
    reply: () =>
      'Nous ne vendons pas vos données, et votre employeur ne voit rien. Vous pouvez exporter ou supprimer toutes vos données ' +
      'depuis votre profil, à tout moment.',
    actions: [{ type: 'navigate', to: '/app/profil', label: 'Ouvrir mon profil' }],
  },
  {
    category: 'salutation',
    match: (t) => /^(bonjour|bonsoir|salut|coucou|hello|hey)\b/.test(t),
    reply: () =>
      'Bonjour, je suis Cora. Je suis un assistant automatique à réponses préparées à l’avance, pas une intelligence artificielle. Je ne remplace pas un professionnel de santé. ' +
      'Je peux vous aider à trouver une information, à remplir votre fiche ou à lancer le Relais.',
    actions: [
      { type: 'navigate', to: '/app/point', label: 'Faire le point' },
      { type: 'navigate', to: '/app/professionnels', label: 'Trouver un professionnel' },
    ],
  },
  {
    category: 'merci',
    match: (t) => has(t, ['merci', 'super', 'parfait', 'genial']),
    reply: () => 'Avec plaisir. Prenez soin de vous. Le bouton « Besoin d’aide maintenant » reste visible sur chaque écran.',
    actions: [],
  },
];

const FALLBACK = {
  category: 'incompris',
  text:
    'Je n’ai pas bien compris. Je peux vous aider à faire le point, à préparer votre fiche, à trouver un professionnel ' +
    'ou à lire une ressource. Tout est aussi dans la rubrique « Accompagnements ». Si vous êtes en danger, appelez le 15 ou le 112.',
  actions: [
    { type: 'navigate', to: '/app/accompagnements', label: 'Voir les accompagnements' },
    { type: 'navigate', to: '/app/point', label: 'Faire le point' },
    { type: 'navigate', to: '/app/professionnels', label: 'Trouver un professionnel' },
  ],
};

export function answer(message) {
  const t = normalize(message);
  for (const rule of RULES) {
    if (rule.match(t)) {
      const out = rule.reply(t);
      if (typeof out === 'string') return { category: rule.category, text: out, actions: rule.actions };
      return { category: rule.category, ...out };
    }
  }
  return FALLBACK;
}
