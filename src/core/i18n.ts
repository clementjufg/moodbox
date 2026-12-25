import { DICO } from '../data/lang';

// Langues de l'app. Le texte français du code sert de clé : une traduction oubliée s'affiche en français,
// et « npm run check:lang » la signale. Les deux autres langues sont dans src/data/lang.ts.

export type Lang = 'fr' | 'en' | 'es';
export const LANGS: Record<Lang, string> = { fr: 'Français', en: 'English', es: 'Español' };
export const isLang = (v: unknown): v is Lang => typeof v === 'string' && v in LANGS;

export let lang: Lang = 'fr';

/** Première langue du téléphone que l'app connaît ; anglais pour toutes les autres. */
export function phoneLang(): Lang {
  for (const l of navigator.languages?.length ? navigator.languages : [navigator.language || '']) {
    const k = l.slice(0, 2).toLowerCase();
    if (isLang(k)) return k;
  }
  return 'en';
}

/** Texte dans la langue de l'app ; {0}, {1}… reçoivent les valeurs. */
export function tx(fr: string, ...a: (string | number)[]): string {
  const s = lang === 'fr' ? fr : DICO[fr]?.[lang === 'en' ? 0 : 1] ?? fr;
  return a.length ? s.replace(/\{(\d)\}/g, (_, i) => String(a[+i])) : s;
}

export const nombre = (n: number): string => n.toLocaleString(lang);

const suivent: ((l: Lang) => void)[] = [];
/** Appelle f à chaque changement de langue. */
export const onLang = (f: (l: Lang) => void): void => { suivent.push(f); };

/** Garde une table de libellés (tableau ou objet) dans la langue de l'app. */
export function suitLangue(table: string[] | Record<string, string>): void {
  const t = table as Record<string, string>, fr = { ...t };
  onLang(() => { for (const k in fr) t[k] = tx(fr[k]); });
}

export function setLang(l: Lang): void {
  if (l === lang) return;
  lang = l;
  suivent.forEach((f) => f(l));
}
