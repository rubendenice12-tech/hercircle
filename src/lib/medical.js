// Précisions de « Mon point » et fiche de consultation en langage médical.
// Chaque choix a deux libellés : `label` (ce que lit l'utilisatrice) et `med` (ce que lit le médecin).
// La fiche décrit ce que la patiente rapporte : elle ne pose jamais de diagnostic.

const SYMPTOMS = {
  moral: [
    { value: 'tristesse', label: 'Je me sens triste ou vide', med: 'humeur triste' },
    { value: 'plaisir', label: 'Je n’ai plus envie de rien', med: 'perte d’intérêt et de plaisir (anhédonie)' },
    { value: 'anxiete', label: 'Je suis souvent angoissée ou stressée', med: 'anxiété' },
    { value: 'sommeil', label: 'Je dors mal', med: 'troubles du sommeil' },
    { value: 'fatigue', label: 'Je suis épuisée', med: 'asthénie' },
    { value: 'appetit', label: 'Mon appétit a changé', med: 'modification de l’appétit' },
    { value: 'concentration', label: 'J’ai du mal à me concentrer', med: 'troubles de la concentration' },
    { value: 'irritabilite', label: 'Je suis irritable', med: 'irritabilité' },
    { value: 'panique', label: 'J’ai des crises d’angoisse', med: 'attaques de panique' },
  ],
  regles: [
    { value: 'douleurs', label: 'Règles douloureuses', med: 'dysménorrhée' },
    { value: 'abondantes', label: 'Règles très abondantes', med: 'ménorragies' },
    { value: 'irregulieres', label: 'Cycles irréguliers', med: 'cycles irréguliers' },
    { value: 'absence', label: 'Absence de règles', med: 'aménorrhée' },
    { value: 'entre', label: 'Saignements entre les règles', med: 'métrorragies' },
    { value: 'rapports', label: 'Douleurs pendant les rapports', med: 'dyspareunie' },
    { value: 'spm', label: 'Gros coup de moins bien avant les règles', med: 'syndrome prémenstruel marqué' },
    { value: 'contraception', label: 'Question sur ma contraception', med: 'demande de conseil contraceptif' },
    { value: 'pertes', label: 'Pertes inhabituelles, démangeaisons', med: 'leucorrhées inhabituelles, prurit' },
  ],
  pma: [
    { value: 'essais', label: 'Nous essayons depuis longtemps', med: 'désir de grossesse non abouti' },
    { value: 'bilan', label: 'Je voudrais faire un bilan de fertilité', med: 'demande de bilan de fertilité' },
    { value: 'parcours', label: 'Je suis déjà en parcours de PMA', med: 'parcours d’AMP en cours' },
    { value: 'echecs', label: 'J’ai vécu des échecs de tentatives', med: 'échecs de tentatives antérieures' },
    { value: 'effets', label: 'Les traitements me fatiguent', med: 'effets indésirables des traitements de stimulation' },
    { value: 'moral', label: 'Le parcours pèse sur mon moral', med: 'retentissement psychologique du parcours' },
    { value: 'couple', label: 'Le parcours pèse sur mon couple', med: 'retentissement sur le couple' },
  ],
  'post-partum': [
    { value: 'fatigue', label: 'Je suis épuisée', med: 'asthénie' },
    { value: 'pleurs', label: 'Je pleure souvent', med: 'labilité émotionnelle, pleurs fréquents' },
    { value: 'anxiete', label: 'Je m’inquiète beaucoup pour le bébé', med: 'anxiété centrée sur l’enfant' },
    { value: 'lien', label: 'J’ai du mal à me sentir proche du bébé', med: 'difficultés dans le lien mère-enfant' },
    { value: 'sommeil', label: 'Je n’arrive pas à dormir même quand je peux', med: 'insomnie' },
    { value: 'douleurs', label: 'J’ai encore des douleurs (cicatrice, périnée)', med: 'douleurs périnéales ou cicatricielles' },
    { value: 'allaitement', label: 'L’allaitement est difficile', med: 'difficultés d’allaitement' },
    { value: 'fuites', label: 'J’ai des fuites urinaires', med: 'incontinence urinaire' },
  ],
  perte: [
    { value: 'tristesse', label: 'Je suis très triste', med: 'humeur triste, réaction de deuil' },
    { value: 'culpabilite', label: 'Je me sens coupable', med: 'sentiment de culpabilité' },
    { value: 'saignements', label: 'J’ai encore des saignements', med: 'saignements persistants' },
    { value: 'douleurs', label: 'J’ai encore des douleurs', med: 'douleurs pelviennes' },
    { value: 'sommeil', label: 'Je dors mal', med: 'troubles du sommeil' },
    { value: 'peur', label: 'J’ai peur pour une prochaine grossesse', med: 'anxiété concernant une future grossesse' },
    { value: 'isolement', label: 'Je me sens seule', med: 'isolement' },
  ],
  menopause: [
    { value: 'bouffees', label: 'Bouffées de chaleur', med: 'bouffées vasomotrices' },
    { value: 'sueurs', label: 'Sueurs la nuit', med: 'sueurs nocturnes' },
    { value: 'sommeil', label: 'Je dors mal', med: 'troubles du sommeil' },
    { value: 'humeur', label: 'Mon humeur change souvent', med: 'troubles de l’humeur' },
    { value: 'secheresse', label: 'Sécheresse intime', med: 'sécheresse vaginale' },
    { value: 'libido', label: 'Moins de désir', med: 'baisse de la libido' },
    { value: 'articulations', label: 'Douleurs dans les articulations', med: 'arthralgies' },
    { value: 'cycles', label: 'Règles irrégulières', med: 'irrégularités menstruelles' },
    { value: 'memoire', label: 'Trous de mémoire', med: 'troubles mnésiques' },
  ],
  violences: [
    { value: 'physiques', label: 'Violences physiques', med: 'violences physiques' },
    { value: 'sexuelles', label: 'Violences sexuelles', med: 'violences sexuelles' },
    { value: 'psychologiques', label: 'Violences psychologiques', med: 'violences psychologiques' },
    { value: 'economiques', label: 'Contrôle de mon argent', med: 'violences économiques' },
    { value: 'blessures', label: 'J’ai des blessures ou des douleurs', med: 'lésions ou douleurs à constater' },
    { value: 'peur', label: 'J’ai peur, je sursaute', med: 'hypervigilance, peur' },
    { value: 'sommeil', label: 'Je dors mal, je fais des cauchemars', med: 'troubles du sommeil, cauchemars' },
  ],
  autre: [
    { value: 'fatigue', label: 'Fatigue', med: 'asthénie' },
    { value: 'douleurs', label: 'Douleurs', med: 'douleurs' },
    { value: 'sommeil', label: 'Je dors mal', med: 'troubles du sommeil' },
    { value: 'stress', label: 'Stress', med: 'anxiété' },
    { value: 'poids', label: 'Mon poids a changé', med: 'variation pondérale' },
    { value: 'digestion', label: 'Troubles digestifs', med: 'troubles digestifs' },
  ],
};

const EXPECTATIONS = [
  { value: 'comprendre', label: 'Comprendre ce que j’ai', med: 'explications sur ses symptômes' },
  { value: 'examens', label: 'Faire des examens', med: 'bilan complémentaire' },
  { value: 'traitement', label: 'Un traitement ou un ajustement', med: 'discussion d’un traitement ou de son ajustement' },
  { value: 'orientation', label: 'Être orientée vers un spécialiste', med: 'orientation vers un spécialiste' },
  { value: 'psy', label: 'Un soutien psychologique', med: 'orientation vers un soutien psychologique' },
  { value: 'arret', label: 'Un arrêt de travail', med: 'évaluation d’un arrêt de travail' },
  { value: 'certificat', label: 'Un certificat médical', med: 'rédaction d’un certificat médical' },
  { value: 'ecoute', label: 'Être écoutée', med: 'écoute et réassurance' },
];

const IMPACTS = [
  { value: 'travail', label: 'Mon travail ou mes études', med: 'activité professionnelle ou scolaire' },
  { value: 'sommeil', label: 'Mon sommeil', med: 'sommeil' },
  { value: 'couple', label: 'Ma vie de couple ou intime', med: 'vie de couple et sexualité' },
  { value: 'famille', label: 'Ma vie de famille', med: 'vie familiale' },
  { value: 'social', label: 'Mes sorties, mes amis', med: 'vie sociale' },
  { value: 'sport', label: 'Le sport, mes activités', med: 'activités physiques et loisirs' },
];

const choice = (value, label, med) => ({ value, label, med: med ?? label.toLowerCase() });

// Questions propres à chaque motif, en plus des symptômes.
const SPECIFIC = {
  moral: [
    { key: 'ideesNoires', type: 'single', label: 'Vous arrive-t-il d’avoir des idées noires ou l’envie de ne plus être là ?', safety: true,
      options: [choice('non', 'Non', 'absence d’idées suicidaires déclarée'), choice('parfois', 'Parfois', 'idées suicidaires passives rapportées'), choice('souvent', 'Souvent', 'idées suicidaires fréquentes rapportées'), choice('prefere-pas', 'Je préfère ne pas répondre', 'question des idées suicidaires non renseignée')] },
  ],
  regles: [
    { key: 'dernieresRegles', type: 'date', label: 'Date du début de vos dernières règles', optional: true, med: 'Date des dernières règles (DDR)' },
    { key: 'contraceptionActuelle', type: 'single', label: 'Votre contraception actuelle',
      options: [choice('aucune', 'Aucune', 'pas de contraception'), choice('pilule', 'Pilule', 'contraception orale'), choice('sterilet-cuivre', 'Stérilet au cuivre', 'DIU au cuivre'), choice('sterilet-hormonal', 'Stérilet hormonal', 'DIU au lévonorgestrel'), choice('implant', 'Implant', 'implant contraceptif'), choice('preservatif', 'Préservatif', 'préservatif'), choice('autre', 'Autre', 'autre contraception')] },
  ],
  pma: [
    { key: 'dureeEssais', type: 'single', label: 'Depuis combien de temps essayez-vous d’avoir un enfant ?',
      options: [choice('moins-1', 'Moins d’un an', 'depuis moins d’un an'), choice('1-2', 'De 1 à 2 ans', 'depuis 1 à 2 ans'), choice('plus-2', 'Plus de 2 ans', 'depuis plus de 2 ans')] },
    { key: 'grossesses', type: 'single', label: 'Avez-vous déjà été enceinte ?',
      options: [choice('non', 'Non', 'nulligeste'), choice('oui', 'Oui', 'grossesse(s) antérieure(s)'), choice('prefere-pas', 'Je préfère ne pas répondre', 'non renseigné')] },
  ],
  'post-partum': [
    { key: 'semainesBebe', type: 'number', label: 'Âge de votre bébé, en semaines', min: 0, max: 104, unit: 'semaines', med: 'Post-partum' },
    { key: 'accouchement', type: 'single', label: 'Comment s’est passé l’accouchement ?',
      options: [choice('voie-basse', 'Par voie basse', 'accouchement par voie basse'), choice('cesarienne', 'Par césarienne', 'accouchement par césarienne'), choice('instruments', 'Avec forceps ou ventouse', 'accouchement instrumental'), choice('prefere-pas', 'Je préfère ne pas répondre', 'mode d’accouchement non renseigné')] },
    { key: 'ideesNoires', type: 'single', label: 'Vous arrive-t-il d’avoir des idées noires ou l’envie de ne plus être là ?', safety: true,
      options: [choice('non', 'Non', 'absence d’idées suicidaires déclarée'), choice('parfois', 'Parfois', 'idées suicidaires passives rapportées'), choice('souvent', 'Souvent', 'idées suicidaires fréquentes rapportées'), choice('prefere-pas', 'Je préfère ne pas répondre', 'question des idées suicidaires non renseignée')] },
  ],
  perte: [
    { key: 'semainesGrossesse', type: 'number', label: 'À combien de semaines de grossesse ?', min: 1, max: 42, unit: 'SA', optional: true, med: 'Terme' },
    { key: 'ilYa', type: 'single', label: 'Il y a combien de temps ?',
      options: [choice('jours', 'Quelques jours', 'il y a quelques jours'), choice('semaines', 'Quelques semaines', 'il y a quelques semaines'), choice('mois', 'Plusieurs mois', 'il y a plusieurs mois'), choice('an', 'Plus d’un an', 'il y a plus d’un an')] },
  ],
  menopause: [
    { key: 'dernieresRegles', type: 'single', label: 'Vos dernières règles remontent à…',
      options: [choice('encore', 'J’ai encore mes règles', 'cycles encore présents'), choice('moins-1', 'Moins d’un an', 'aménorrhée de moins d’un an'), choice('plus-1', 'Plus d’un an', 'aménorrhée de plus d’un an')] },
  ],
  violences: [
    { key: 'auteur', type: 'single', label: 'La personne est…',
      options: [choice('partenaire', 'Mon ou ma partenaire, ou ex', 'partenaire ou ex-partenaire'), choice('famille', 'Une personne de ma famille', 'membre de la famille'), choice('travail', 'Une personne au travail', 'contexte professionnel'), choice('inconnu', 'Une personne inconnue', 'personne inconnue'), choice('prefere-pas', 'Je préfère ne pas répondre', 'non renseigné')] },
    { key: 'encore', type: 'single', label: 'Les violences continuent-elles ?',
      options: [choice('oui', 'Oui', 'violences actuelles'), choice('non', 'Non, c’est fini', 'violences passées'), choice('prefere-pas', 'Je préfère ne pas répondre', 'non renseigné')] },
  ],
  autre: [],
};

const SINCE_MED = { jours: 'quelques jours', semaines: 'quelques semaines', mois: 'plusieurs mois', longtemps: 'plus d’un an' };
const REASON_MED = {
  moral: 'Baisse de moral, stress et fatigue',
  violences: 'Consultation dans un contexte de violences',
  regles: 'Suivi gynécologique (cycle, règles, contraception)',
  pma: 'Désir de grossesse, parcours de fertilité',
  'post-partum': 'Consultation du post-partum',
  perte: 'Suites d’une fausse couche ou d’une perte de grossesse',
  menopause: 'Symptômes évocateurs de la périménopause ou de la ménopause (à évaluer)',
  autre: 'Consultation de médecine générale',
};

// Liste des questions affichées à l'écran, selon le motif choisi au début de « Mon point ».
export function detailQuestions(reason) {
  const r = SYMPTOMS[reason] ? reason : 'autre';
  return [
    { key: 'age', type: 'number', label: 'Quel âge avez-vous ?', min: 15, max: 110, unit: 'ans' },
    { key: 'symptoms', type: 'multi', label: 'Qu’est-ce que vous ressentez ?', hint: 'Plusieurs choix possibles.', options: SYMPTOMS[r] },
    { key: 'intensity', type: 'scale', label: 'À quel point cela vous gêne-t-il, de 0 à 10 ?', hint: '0 = pas du tout, 10 = c’est insupportable.' },
    { key: 'impacts', type: 'multi', label: 'Qu’est-ce que cela touche dans votre vie ?', hint: 'Plusieurs choix possibles.', options: IMPACTS, optional: true },
    ...SPECIFIC[r],
    { key: 'history', type: 'text', label: 'Vos antécédents de santé importants', hint: 'Maladies, opérations, grossesses… Laissez vide si rien.', optional: true, max: 300 },
    { key: 'treatments', type: 'text', label: 'Les médicaments que vous prenez', hint: 'Avec la dose si vous la connaissez.', optional: true, max: 300 },
    { key: 'allergies', type: 'text', label: 'Vos allergies', hint: 'Laissez vide si aucune.', optional: true, max: 200 },
    { key: 'expectations', type: 'multi', label: 'Qu’attendez-vous de ce rendez-vous ?', hint: 'Plusieurs choix possibles.', options: EXPECTATIONS },
    { key: 'free', type: 'text', label: 'Autre chose à dire à votre médecin ?', hint: 'Avec vos mots, ce sera recopié tel quel.', optional: true, max: 500 },
  ];
}

export function needsHelp(details) {
  return ['parfois', 'souvent'].includes(details?.ideesNoires);
}

const medOf = (options, v) => options?.find((o) => o.value === v)?.med;
const medList = (options, list = []) => list.map((v) => medOf(options, v)).filter(Boolean);
const sentence = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : '');
const clean = (s) => s?.trim().replace(/[.\s]+$/, '') || '';
const joinFr = (list) => (list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} et ${list.at(-1)}`);

// Transforme les réponses en sections de fiche, rédigées comme une lettre de consultation.
export function buildMedicalFiche(answers = {}, details = {}) {
  const reason = SYMPTOMS[answers.reason] ? answers.reason : 'autre';
  const questions = detailQuestions(reason);
  const q = Object.fromEntries(questions.map((x) => [x.key, x]));
  const out = {};

  out.patiente = details.age ? `Patiente de ${details.age} ans.` : 'Patiente (âge non renseigné).';

  out.motif = `${REASON_MED[reason]}.${answers.since ? ` Évolution depuis ${SINCE_MED[answers.since]}.` : ''}`;

  const hist = [];
  const symptoms = medList(q.symptoms.options, details.symptoms);
  if (symptoms.length) hist.push(`La patiente rapporte : ${joinFr(symptoms)}.`);
  if (Number.isFinite(details.intensity)) hist.push(`Gêne évaluée à ${details.intensity}/10 (échelle numérique).`);
  for (const s of SPECIFIC[reason]) {
    const v = details[s.key];
    if (v === undefined || v === '' || v === null) continue;
    if (s.type === 'single') hist.push(`${sentence(medOf(s.options, v))}.`);
    else if (s.type === 'number') hist.push(s.key === 'semainesBebe' ? `Post-partum de ${v} semaine${v > 1 ? 's' : ''}.` : `${s.med} : ${v} ${s.unit}.`);
    else if (s.type === 'date') hist.push(`${s.med} : ${new Date(v).toLocaleDateString('fr-FR')}.`);
  }
  out.histoire = hist.join(' ') || 'Symptômes non précisés par la patiente.';

  const impacts = medList(IMPACTS, details.impacts);
  out.retentissement = impacts.length ? `Retentissement rapporté sur : ${joinFr(impacts)}.` : 'Retentissement non précisé.';

  const ant = [
    `Antécédents : ${clean(details.history) || 'aucun signalé'}.`,
    `Traitements en cours : ${clean(details.treatments) || 'aucun signalé'}.`,
    `Allergies : ${clean(details.allergies) || 'aucune connue'}.`,
  ];
  out.antecedents = ant.join('\n');

  const exp = medList(EXPECTATIONS, details.expectations);
  out.attentes = exp.length ? `La patiente souhaite : ${joinFr(exp)}.` : 'Attentes non précisées.';

  const alerts = [];
  if (answers.safe === 'non') alerts.push('la patiente indique ne pas se sentir en sécurité actuellement');
  if (details.ideesNoires && details.ideesNoires !== 'non') alerts.push(medOf(q.ideesNoires?.options, details.ideesNoires));
  if (details.encore === 'oui') alerts.push('violences toujours en cours');
  out.alerte = alerts.length ? `À noter : ${joinFr(alerts)}.` : '';

  out.parole = details.free?.trim() ? `« ${details.free.trim()} »` : '';
  return out;
}

// Ordre et titres des sections de la fiche.
export const FICHE_SECTIONS = [
  { key: 'patiente', label: 'Patiente', rows: 1 },
  { key: 'motif', label: 'Motif de consultation', rows: 2 },
  { key: 'histoire', label: 'Histoire et symptômes rapportés', rows: 4 },
  { key: 'retentissement', label: 'Retentissement fonctionnel', rows: 2 },
  { key: 'antecedents', label: 'Antécédents, traitements, allergies', rows: 3 },
  { key: 'alerte', label: 'Points d’attention', rows: 2 },
  { key: 'attentes', label: 'Attentes de la patiente', rows: 2 },
  { key: 'parole', label: 'En ses mots', rows: 2 },
  { key: 'questions', label: 'Questions de la patiente', rows: 4 },
];

export const FICHE_DISCLAIMER = 'Fiche préparée par la patiente avec l’application hercircle, à partir de ses propres réponses. Elle ne constitue ni un diagnostic ni un avis médical.';

// Texte brut de la fiche, pour l'e-mail, le partage ou la copie.
export function ficheText(fields, hidden = [], date = new Date()) {
  const parts = [`FICHE DE CONSULTATION — ${date.toLocaleDateString('fr-FR')}`, ''];
  for (const s of FICHE_SECTIONS) {
    const v = fields[s.key]?.trim();
    if (!v || hidden.includes(s.key)) continue;
    parts.push(s.label.toUpperCase(), v, '');
  }
  parts.push(FICHE_DISCLAIMER);
  return parts.join('\n');
}
