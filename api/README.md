# Comptes Mood Box

API des comptes, hébergée chez Scaleway à Paris : fonction serverless (Node 26), base PostgreSQL, e-mails par TEM.
Le site reste chez Cloudflare. Sans compte, l'app fonctionne entièrement en local.

- Tests : `npm run test:api` (PostgreSQL embarqué, rien à installer).
- En local : `npm run dev:api` (port 8787, les codes s'affichent dans la console), puis `VITE_API_BASE=http://localhost:8787 npm run dev`.
- Paquet à déployer : `npm run api:build` → `api/dist/moodbox-api.zip`.

## Mise en service (avant de pousser sur main, qui met le site en ligne)
1. **Compte Scaleway** : créé par le propriétaire, avec moyen de paiement. Projet « moodbox ». Poser une alerte de budget.
2. **E-mails** (Transactional Email, Paris) : ajouter `moodboxapp.com`, puis les enregistrements DNS dans Cloudflare. Attention à SPF : un seul enregistrement par nom, à fusionner avec celui d'Email Routing. Ne pas toucher aux MX (contact@).
3. **Base** : Serverless SQL Database, Paris, minimum 0 vCPU, maximum 1. Accès IAM `moodbox-base` (droit `ServerlessSQLDatabaseReadWrite`, projet moodbox). Dans `.env.api` (ignoré par git) : `DATABASE_URL`, sans clé, et `PGPASSWORD`, la clé. Puis `npm run api:schema`.
4. **Fonction** : Paris, Node 26, gestionnaire `handler.handle`, 256 Mo, 0 à 2 instances, HTTPS seul, dépôt du zip.
   - Variables : `SITE_ORIGINS=https://moodboxapp.com,https://www.moodboxapp.com`, `EMAIL_FROM=connexion@moodboxapp.com`, `MAIL_DAILY_MAX=100`, `TEM_PROJECT=<id du projet>`, `DATABASE_URL` (sans clé)
   - Secrets : `PGPASSWORD` (clé de `moodbox-base`), `AUTH_SECRET` (`openssl rand -hex 32`), `TEM_KEY` (clé de `moodbox-mail`, droit `TransactionalEmailEmailApiCreate`)
   - Déclencheur horaire : `17 3 * * *`, corps `{}` (ménage quotidien).
5. **Domaine** : CNAME `api` vers l'adresse de la fonction, en mode **DNS uniquement** (nuage gris), pour que les comptes ne passent pas par Cloudflare. Puis ajouter `api.moodboxapp.com` à la fonction.
6. **Vérifier l'adresse IP** : la limite de 10 demandes par heure lit `X-Envoy-External-Address`, que Scaleway réécrit à l'entrée (vérifié le 2026-12-23). Ne pas lire le début de `X-Forwarded-For` : le visiteur peut le falsifier.
7. **Confidentialité** : mettre la date, faire relire le texte.
8. Pousser, puis tester une vraie connexion et une suppression de compte.

Quand le trafic dépasse environ 30 visites isolées par jour, une petite base fixe (Managed PostgreSQL) coûte moins cher : seule `DATABASE_URL` change.

Ne jamais changer `tid()` (src/core/library.ts) : ces identifiants sont enregistrés dans les comptes.
