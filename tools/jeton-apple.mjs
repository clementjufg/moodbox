// Jeton public d'Apple Music pour le site : signé ici avec la clé privée (prive/cles, jamais dans le dépôt), valable six mois.
// Il porte nos adresses, comme Apple le recommande, mais son catalogue répond aussi ailleurs (essai du 2026-12-28) : en cas d'abus,
// révoquer la clé et en créer une autre. Il n'ouvre que le catalogue public, aucun compte. Il est visible dans la page, comme pour tout site qui utilise MusicKit.
// npm run jeton:apple   puis valider src/data/jeton-apple.txt
import { sign } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const KID = 'M4DUU48HS2', CLE = new URL('../prive/cles/AuthKey_' + KID + '.p8', import.meta.url), SORTIE = new URL('../src/data/jeton-apple.txt', import.meta.url);
const SITE = ['https://moodboxapp.com', 'https://www.moodboxapp.com', 'https://moodboxing.cjunes.workers.dev'];

/** '' sans la clé : le site se construit alors sans lecteur Apple Music. */
export function signe(origin, secondes) {
  if (!existsSync(CLE)) return '';
  const b = (o) => Buffer.from(JSON.stringify(o)).toString('base64url'), t = Math.floor(Date.now() / 1000);
  const corps = b({ alg: 'ES256', kid: KID }) + '.' + b({ iss: '7689S9Z33Q', iat: t - 60, exp: t + secondes, origin });
  return corps + '.' + sign('sha256', Buffer.from(corps), { key: readFileSync(CLE), dsaEncoding: 'ieee-p1363' }).toString('base64url');
}

export const LOCAL = ['http://localhost:5173', 'http://localhost:4173'];
export const finDe = (jeton) => JSON.parse(Buffer.from(jeton.split('.')[1], 'base64url')).exp * 1000;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const j = signe(SITE, 182 * 86400);
  if (!j) { console.error('Clé introuvable dans prive/cles.'); process.exit(1); }
  writeFileSync(SORTIE, j + '\n');
  console.log('Jeton écrit, valable jusqu’au ' + new Date(finDe(j)).toLocaleDateString('fr') + '.');
}
