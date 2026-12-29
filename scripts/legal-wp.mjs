// Génère la page « Mentions légales » du thème WordPress à partir de src/site/legal.js.
import fs from 'node:fs';
import { LEGAL } from '../src/site/legal.js';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
let out = `<!-- wp:paragraph {"className":"muted small"} -->\n<p class="muted small">Dernière mise à jour : ${LEGAL.maj}</p>\n<!-- /wp:paragraph -->\n`;
for (const s of LEGAL.sections) {
  out += `\n<!-- wp:heading -->\n<h2 class="wp-block-heading">${esc(s.titre)}</h2>\n<!-- /wp:heading -->\n`;
  for (const l of s.lignes) out += `\n<!-- wp:paragraph -->\n<p>${esc(l)}</p>\n<!-- /wp:paragraph -->\n`;
}
fs.writeFileSync(new URL('../wordpress/hercircle/content/mentions-legales.html', import.meta.url), out);
console.log('ok', out.length);
