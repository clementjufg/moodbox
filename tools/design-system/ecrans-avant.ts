// À charger avant l'app : date, hasard et stockage fixes, pour que les fiches soient toujours identiques.
const Vraie = Date, FIXE = new Vraie(2026, 3, 5, 9, 41).getTime(), T0 = Vraie.now();
const maintenant = () => FIXE + (Vraie.now() - T0);
window.Date = class extends Vraie {
  constructor(...a: unknown[]) { if (a.length) super(...(a as [number])); else super(maintenant()); }
  static now() { return maintenant(); }
} as DateConstructor;
let g = 7;
Math.random = () => { g = (g * 16807) % 2147483647; return g / 2147483647; };
const m = new Map<string, string>();
Object.defineProperty(window, 'localStorage', { configurable: true, value: { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, String(v)); }, removeItem: (k: string) => { m.delete(k); } } });
// Rien ne sort de la fiche : ni lien, ni fenêtre, ni transition plein écran.
window.open = () => null;
navigator.canShare = () => true; // comme sur iPhone : la feuille Partager montre « Story Instagram »
navigator.share = () => Promise.resolve();
Object.defineProperty(document, 'startViewTransition', { configurable: true, value: undefined });
document.addEventListener('click', (e) => { if ((e.target as Element).closest?.('a')) e.preventDefault(); }, true);
