-- Comptes Mood Box (PostgreSQL) : e-mail, sessions, et éléments synchronisés.
-- Les dates sont en millisecondes (epoch). Relançable sans risque : npm run api:schema
CREATE TABLE IF NOT EXISTS users (
  id      text PRIMARY KEY,
  email   text NOT NULL UNIQUE,
  created bigint NOT NULL,
  seen    bigint NOT NULL,
  warned  bigint NOT NULL DEFAULT 0, -- date du rappel avant suppression pour inactivité
  rev     integer NOT NULL DEFAULT 0 -- numéro de la dernière écriture, pour ne renvoyer que le nouveau
);
CREATE INDEX IF NOT EXISTS users_seen ON users (seen);

CREATE TABLE IF NOT EXISTS sessions (
  hash    text PRIMARY KEY,          -- SHA-256 du jeton : le jeton lui-même n'est jamais stocké
  user_id text NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  created bigint NOT NULL,
  seen    bigint NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_user ON sessions (user_id);

CREATE TABLE IF NOT EXISTS login_codes (
  email   text PRIMARY KEY,
  hash    text NOT NULL,
  expires bigint NOT NULL,
  tries   integer NOT NULL DEFAULT 0
);

-- kind : m = mood favori, t = titre favori, p = titre écouté, x = mix, s = réglage.
CREATE TABLE IF NOT EXISTS items (
  user_id text NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  kind    text NOT NULL,
  ref     text NOT NULL,
  data    text,
  t       bigint NOT NULL,            -- date de la modification sur l'appareil : la plus récente gagne
  gone    smallint NOT NULL DEFAULT 0, -- 1 = retiré ; purgé après 90 jours
  rev     integer NOT NULL,
  PRIMARY KEY (user_id, kind, ref)
);

-- Limitation des demandes (clé hachée), purgée chaque jour.
CREATE TABLE IF NOT EXISTS hits (k text NOT NULL, at bigint NOT NULL);
CREATE INDEX IF NOT EXISTS hits_k ON hits (k, at);

-- Dernier ménage.
CREATE TABLE IF NOT EXISTS meta (k text PRIMARY KEY, v bigint NOT NULL);
