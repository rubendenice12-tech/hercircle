// Fiche de consultation en langage médical (partie 7.4 : « Mon point » personnalisé).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildMedicalFiche, detailQuestions, ficheText, needsHelp } from '../src/lib/medical.js';

test('Les questions changent selon le motif', () => {
  const keys = (r) => detailQuestions(r).map((q) => q.key);
  assert.ok(keys('post-partum').includes('semainesBebe'));
  assert.ok(keys('regles').includes('contraceptionActuelle'));
  assert.ok(!keys('regles').includes('semainesBebe'));
  assert.equal(keys('inconnu')[0], 'age'); // motif inconnu : questions générales
});

test('La fiche traduit les réponses en termes médicaux, sans diagnostic', () => {
  const f = buildMedicalFiche(
    { reason: 'regles', since: 'mois', safe: 'oui' },
    { age: 24, symptoms: ['douleurs', 'abondantes'], intensity: 8, impacts: ['travail'], contraceptionActuelle: 'pilule', treatments: 'Ibuprofène 400 mg', expectations: ['examens'] },
  );
  assert.equal(f.patiente, 'Patiente de 24 ans.');
  assert.match(f.motif, /Évolution depuis plusieurs mois/);
  assert.match(f.histoire, /dysménorrhée et ménorragies/);
  assert.match(f.histoire, /8\/10/);
  assert.match(f.histoire, /Contraception orale/);
  assert.match(f.antecedents, /Ibuprofène 400 mg/);
  assert.match(f.antecedents, /Allergies : aucune connue/);
  assert.match(f.attentes, /bilan complémentaire/);
  assert.equal(f.alerte, '');
});

test('Les signaux d’alerte sont signalés au médecin et déclenchent l’aide', () => {
  const details = { ideesNoires: 'parfois' };
  assert.equal(needsHelp(details), true);
  const f = buildMedicalFiche({ reason: 'moral', since: 'semaines', safe: 'non' }, details);
  assert.match(f.alerte, /ne pas se sentir en sécurité/);
  assert.match(f.alerte, /idées suicidaires passives/);
});

test('Le texte envoyé respecte les sections retirées et porte la mention', () => {
  const f = buildMedicalFiche({ reason: 'menopause', since: 'longtemps' }, { age: 51, symptoms: ['bouffees'] });
  const t = ficheText({ ...f, questions: 'Quels traitements ?' }, ['antecedents']);
  assert.match(t, /BOUFFÉES|bouffées vasomotrices/);
  assert.doesNotMatch(t, /ANTÉCÉDENTS/);
  assert.match(t, /ne constitue ni un diagnostic/);
});
