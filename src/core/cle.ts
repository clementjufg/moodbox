/**
 * Empreinte courte d'un titre (cyrb53, 53 bits), pour relier les liens du site aux titres de l'app
 * même si l'ordre des playlists change d'une version à l'autre. Utilisée aussi par vite.config.ts.
 */
export const cle = (artist: string, title: string): string => empreinte((artist + ' | ' + title).toLowerCase());

/** Empreinte d'un texte quelconque : elle dit si un contenu du site a changé, et s'il est arrivé entier. */
export function empreinte(s: string): string {
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    a = Math.imul(a ^ c, 2654435761);
    b = Math.imul(b ^ c, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}
