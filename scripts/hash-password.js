// Crée l'empreinte (hash) d'un mot de passe pour server/data/users.json.
// Usage : npm run hash-password -- "mon mot de passe"
import { hashPassword } from '../server/lib/auth.js';

const password = process.argv[2];
if (!password) {
  console.error('Usage : npm run hash-password -- "mot de passe"');
  process.exit(1);
}
console.log(hashPassword(password));
