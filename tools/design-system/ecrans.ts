// Fiches Layouts : l'app entière (src/app.ts), amenée par des touchers simulés jusqu'à l'écran voulu.
// Empaqueté par build.mjs dans project/univers/ecrans.js, appelé par components/Layout<Nom>/preview.html.
import './ecrans-avant';
import { start } from '../../src/app';

declare const COQUE: string; // <div class="app"> d'index.html
type Pas = string | number | (() => void);
interface Ecran {
  /** Sélecteurs touchés dans l'ordre ; un nombre attend (ms). */
  pas?: Pas[];
  /** Blocs cotés dans la colonne Structure : sélecteur, nom. */
  b: [string, string][];
  natif?: true; anime?: true; intro?: true; appli?: string;
}

const $ = (s: string) => document.querySelector<HTMLElement>('#app ' + s);
const saisie = (s: string, v: string) => () => { const i = $(s) as HTMLInputElement; i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); };
const bas = (s: string) => () => { const e = $(s), z = $('#screen')!; if (e) z.scrollTop += e.getBoundingClientRect().top - z.getBoundingClientRect().top - 60; };
const TETE: [string, string][] = [['.brandline', 'Marque'], ['.lcd', 'Afficheur'], ['.tabbar', 'Onglets']], NAV: [string, string][] = [...TETE, ['.navbar', 'Retour']];
const ROW = (r: number) => '.rows [data-row="' + r + '"]', MIX = '.tabbar [data-tab="mix"]', PROFIL = '.tabbar [data-tab="profile"]';
const QUIZ: Pas[] = [MIX, '[data-mx-ev="apero"]'];

const E: Record<string, Ecran> = {
  LayoutAppShell: { anime: true, b: [...TETE, ['.screen', 'Zone d’écran, défile']] },
  LayoutIntro: { intro: true, anime: true, b: [['.i-x', '×'], ['.i-kicker', 'Marque'], ['.i-title', 'Titre'], ['.i-sub', 'Chiffres'], ['.i-scope', 'Oscilloscope'], ['.i-rows', 'Univers'], ['.i-steps li', 'Étape'], ['.i-ticker', 'Bandeau'], ['.i-cta .btn', 'Action']] },
  LayoutUniversePicker: { intro: true, pas: ['[data-i-enter]'], b: [['.i-x', '×'], ['.i-kicker', 'Étape'], ['.i-title', 'Titre'], ['.i-psub', 'Aide'], ['.i-u', 'Univers']] },
  LayoutPlatformPicker: { intro: true, pas: ['[data-i-enter]', '[data-i-row="3"]'], b: [['.i-x', '×'], ['.i-kicker', 'Étape'], ['.i-title', 'Titre'], ['.i-psub', 'Aide'], ['.pf-btn', 'Appli'], ['.i-next .btn', 'Bouton']] },
  LayoutMoodsGrid: { pas: [ROW(3)], b: [...TETE, ['.hj-duo .hj-card', 'Carte du jour'], ['.rows', 'Univers'], ['.rowtitle', 'Titre'], ['.card .cv', 'Pochette'], ['.card .t', 'Nom, énergie'], ['.home-more .lib-link', 'Raccourci']] },
  LayoutMoodPage: { pas: [ROW(3), '[data-open="38"]'], b: [...NAV, ['.hero', 'Pochette'], ['.pname', 'Nom'], ['.pdesc', 'Description'], ['.pmeta', 'Énergie, bpm'], ['.pact .btn:not(.icon)', 'Action'], ['.pact .icon', ''], ['.tl li', 'Titre']] },
  LayoutMoodMixEvent: { pas: [MIX], b: [...TETE, ['.mx-steps', 'Étapes'], ['.mx-title', 'Question'], ['.mx-sub', 'Aide'], ['.mx-cat', 'Catégorie'], ['.mx-ev', 'Occasion']] },
  LayoutMoodMixTiles: { pas: QUIZ, b: [...NAV, ['.mx-steps', 'Étapes'], ['.mx-evline', 'Occasion choisie'], ['.mx-qcount', 'Compteur'], ['.mx-title', 'Question'], ['.mx-sub', 'Aide'], ['.mx-tile', 'Réponse']] },
  LayoutMoodMixQuestion: { pas: [...QUIZ, '[data-mx-ans^="int:"]:nth-child(2)', '.mx-genres [data-mx-ans]:nth-child(2)', '.mx-genres [data-mx-ans]:nth-child(4)', () => { $('#screen')!.scrollTop = 0; }], b: [...NAV, ['.mx-steps', 'Étapes'], ['.mx-evline', 'Occasion choisie'], ['.mx-qcount', 'Compteur'], ['.mx-title', 'Question'], ['.mx-sub', 'Aide'], ['.mx-cat', 'Famille'], ['.mx-genres', 'Styles'], ['.mx-gobar .btn', 'Action']] },
  LayoutMoodMixResult: { pas: [...QUIZ, '[data-mx-ans^="int:"]:nth-child(2)', '[data-mx-next]', '[data-mx-ans^="disc:"]:nth-child(2)', 1500], b: [...NAV, ['.mx-steps', 'Étapes'], ['.mx-rhead>div:first-child', 'Nom du mix'], ['.mx-stats', 'Chiffres'], ['.mx-curve', 'Courbe d’énergie'], ['.mx-bar', ''], ['.mx-legend', 'Univers'], ['.mx-comp', 'Moods'], ['.mx-actions .btn', 'Action'], ['.mx-list li', 'Titre']] },
  LayoutSearch: { pas: ['.tabbar [data-tab="search"]', saisie('#sq', 'jazz')], b: [...TETE, ['#sq', 'Champ'], ['.res-h', 'Groupe'], ['.mrow', 'Mood'], ['.tl li', 'Titre']] },
  LayoutSurprise: { pas: ['.tabbar [data-tab="surprise"]'], b: [...TETE, ['.sp-card .hero', 'Pochette'], ['.sp-body', 'Origine, titre, artiste'], ['.sp-actions .btn', 'Action'], ['.sp-hint', 'Aide']] },
  LayoutProfile: { pas: [PROFIL, '[data-taste="Funk"]', '[data-taste="House"]'], b: [...TETE, ['.st-title', 'Titre'], ['.st-h', 'Libellé'], ['.lib-link', 'Ligne'], ['.pr-sec h3', 'Section'], ['.pr-sec .field', 'Champ'], ['.tastes .rowtab', '']] },
  LayoutProfileTastes: { pas: [PROFIL, '[data-taste="Funk"]', '[data-taste="House"]', '[data-taste="Jazz"]', bas('#pr-t')], b: [...TETE, ['.st-h', 'Libellé'], ['.tastes .rowtab', '34'], ['.pr-sec .field', 'Champ'], ['.pr-sec h3', 'Section']] },
  LayoutSettings: { natif: true, pas: [PROFIL, '[data-tab="style"]', '[data-hj-set="notif"]', 60, '[data-hj-set="anniv"]', 60, () => { $('#screen')!.scrollTop = 0; }], b: [...NAV, ['.st-title', 'Titre'], ['.st-h', 'Section'], ['.pf-seg .btn', 'Choix'], ['.toggle', 'Interrupteur'], ['.hj-lab', 'Libellé'], ['.hj-time', 'Heure'], ['.st-lead', 'Note']] },
  LayoutSettingsNotifs: { natif: true, pas: [PROFIL, '[data-tab="style"]', '[data-hj-set="notif"]', 60, '[data-hj-set="anniv"]', 60, '[data-hj-n="2"]', bas('.hj-time')], b: [...NAV, ['.st-h', 'Section'], ['.pf-seg .btn', 'Choix'], ['.toggle', 'Interrupteur'], ['.hj-lab', 'Libellé'], ['.hj-time', 'Heure'], ['.st-lead', 'Note'], ['.skin', 'Interface']] },
  LayoutLibrary: { pas: [ROW(3), '[data-open="38"]', '.pact [data-fav]', '.tl li:nth-child(1) .fav', '.tl li:nth-child(3) .fav', '[data-back]', '.home-more [data-tab="library"]'], b: [...NAV, ['.pname', 'Titre'], ['.pdesc', 'Où c’est gardé'], ['.lib-link', 'Compte'], ['.res-h', 'Groupe'], ['.mrow', 'Mood'], ['.tl li', 'Titre'], ['.empty', 'Vide']] },
  LayoutPlayer: { natif: true, appli: 'apple', pas: [ROW(3), '[data-open="38"]', '.tl li:nth-child(1) a', 60, '[data-pl="sheet"]'], b: [['.pf-sheet', ''], ['.ps-x', 'Réduire'], ['.ps-cover', 'Pochette du mood'], ['.ps-l', 'Titre, artiste, favori'], ['.ps-time', 'Position'], ['.ps-ctl', 'Commandes'], ['.ps-act .btn', 'Action'], ['.ps-h', 'À suivre'], ['.ps-next li', 'Titre']] },
  LayoutMiniPlayer: { natif: true, appli: 'apple', pas: [ROW(3), '[data-open="38"]', '.tl li:nth-child(1) a', 60], b: [...NAV, ['.hero', 'Pochette'], ['.pname', 'Nom'], ['.pdesc', 'Description'], ['.pmeta', 'Énergie, bpm'], ['.pact .btn:not(.icon)', 'Action'], ['.pact .icon', ''], ['.player', 'Mini-lecteur']] },
  LayoutShareSheet: { pas: [ROW(3), '[data-open="38"]', '[data-share]'], b: [['.pf-sheet', ''], ['.pf-t', 'Titre'], ['.pf-sub', 'Mood'], ['.sh-img', 'Story 9:16'], ['.sh-acts .btn', 'Action'], ['.sh-nets .btn', 'Réseau'], ['.sh-note', 'Mode d’emploi'], ['.pf-cancel', 'Annuler']] },
  LayoutAccountSheet: { pas: [PROFIL, '[data-acc="in"]'], b: [['.pf-sheet', ''], ['.pf-t', 'Titre'], ['.pf-sub', 'Aide'], ['.pf-sheet .field', 'Champ'], ['.ac-err', 'Erreur'], ['.ac-go', 'Action'], ['.pf-cancel', 'Annuler']] },
  LayoutStory: { anime: true, pas: ['[data-hj]'], b: [['.hj-seg', ''], ['.hj-top', 'Style, fermer'], ['.hj-art', 'Visuel animé'], ['.hj-title', 'Titre'], ['.hj-small', 'Durée']] },
  LayoutStoryPage: { anime: true, pas: ['[data-hj]', '[data-hj-go="1"]'], b: [['.hj-seg', ''], ['.hj-top', 'Style, fermer'], ['.hj-ov h2', 'Accroche'], ['.hj-p', 'Texte, d’un bloc'], ['.hj-art', 'Visuel animé']] },
  LayoutStoryEnd: { anime: true, pas: ['[data-hj]', '[data-hj-go="1"]', '[data-hj-go="1"]', '[data-hj-go="1"]', '[data-hj-go="1"]'], b: [['.hj-seg', ''], ['.hj-top', 'Style, fermer'], ['.hj-ov h2', 'Titre'], ['.hj-p', 'Texte'], ['.hj-art', 'Pochette du mood'], ['.hj-row', 'Morceau à écouter'], ['.hj-act .btn', 'Bouton'], ['.hj-more', 'Autre histoire'], ['.hj-more+.hj-small', 'Sources']] },
  LayoutBirthdays: { pas: ['[data-anniv]'], b: [['.pf-sheet', ''], ['.pf-t', 'Titre'], ['.an-l li', 'Artiste, morceau'], ['.pf-cancel', 'Fermer']] },
  LayoutBirthdayShare: { pas: ['[data-anniv]', '[data-an-share="0"]', 700], b: [['.pf-ov:last-child .pf-sheet', ''], ['.pf-ov:last-child .pf-t', 'Titre'], ['.pf-ov:last-child .pf-sub', 'Artiste, âge'], ['.sh-img', 'Story 9:16'], ['.sh-acts .btn', 'Action'], ['.sh-nets .btn', 'Réseau'], ['.sh-note', 'Mode d’emploi'], ['.pf-ov:last-child .pf-cancel', 'Annuler']] },
};

/* Site app : mêmes écrans à 1440 × 900. Le menu et les univers remplacent la barre d'onglets. */
const COLONNE: [string, string][] = [['.brandline', 'Marque'], ['.lcd', 'Afficheur'], ['.tab', 'Menu'], ['#uni button', 'Univers']];
for (const n of ['Intro', 'UniversePicker', 'PlatformPicker', 'MoodsGrid', 'MoodPage', 'MoodMixEvent', 'MoodMixTiles', 'MoodMixQuestion', 'MoodMixResult', 'Search', 'Surprise', 'Profile', 'Library', 'ShareSheet', 'Story']) {
  const e = E['Layout' + n], tete = TETE.every((t) => e.b.includes(t));
  E['LayoutDesktop' + (n === 'MoodsGrid' ? 'Moods' : n)] = { ...e, b: tete ? [...COLONNE, ...e.b.filter((x) => !TETE.includes(x) && x[0] !== '.rows')] : e.b };
}
// Sur le web, pas de notifications : Settings n'a pas les mêmes réglages que dans l'app iPhone.
E.LayoutDesktopSettings = { pas: [PROFIL, '[data-tab="style"]'], b: [...COLONNE, ...E.LayoutSettings.b.filter((x) => !TETE.includes(x)), ['.skin', 'Interface']] };

/** Colonne Structure : les blocs de l'écran, mesurés sur place. */
function cotes(z: HTMLElement, l: [string, string][]): void {
  const app = document.getElementById('app')!, o = app.getBoundingClientRect(), k = o.width / app.offsetWidth || 1;
  // Sur ordinateur, le retour est au-dessus de la fiche, pas des titres : il ne cache rien.
  const nav = app.offsetWidth < 960 ? app.querySelector('.navbar')?.getBoundingClientRect() : undefined, scr = app.querySelector('.screen')!.getBoundingClientRect(), barre = app.querySelector('.mx-gobar')?.getBoundingClientRect();
  z.innerHTML = l.flatMap(([s, nom]) => [...app.querySelectorAll<HTMLElement>(s)].map((e) => {
    const r = e.getBoundingClientRect(), dans = !!e.closest('.screen') && !e.matches('.navbar') && !e.closest('.mx-gobar');
    const y0 = Math.max(r.top, dans ? Math.max(scr.top, nav ? nav.bottom : 0) : o.top), y1 = Math.min(r.bottom, dans ? Math.min(scr.bottom, barre ? barre.top : Infinity) : o.bottom);
    const x0 = Math.max(r.left, o.left), x1 = Math.min(r.right, o.right), h = Math.round(r.height / k);
    if (y1 - y0 < 3 || x1 - x0 < 3) return '';
    const large = x1 - x0 > 60, texte = nom && y1 - y0 >= 11 ? (large ? nom + ' · ' + h : nom.length < 3 ? nom : '') : '';
    return '<i style="left:' + (x0 - o.left) / k + 'px;top:' + (y0 - o.top) / k + 'px;width:' + (x1 - x0) / k + 'px;height:' + (y1 - y0) / k + 'px">' + texte + '</i>';
  })).join('');
}

(window as unknown as { MoodEcran: (id: string) => Promise<void> }).MoodEcran = async (id) => {
  const e = E[id], boite = document.getElementById('ecran')!;
  (window as unknown as { MB_NATIF: boolean }).MB_NATIF = !!e.natif;
  boite.innerHTML = COQUE;
  localStorage.setItem('moodbox-mobile-prefs', JSON.stringify({ skin: 'auto', anim: !!e.anime, lang: 'fr', platform: e.intro ? null : e.appli ?? 'spotify' }));
  start();
  if (!e.intro) $('[data-i-close]')?.click();
  await document.fonts.ready;
  for (const p of e.pas ?? []) {
    if (typeof p === 'number') await new Promise((f) => setTimeout(f, p));
    else if (typeof p === 'function') p();
    else { const c = $(p); if (c) c.click(); else console.error(id + ' : introuvable, ' + p); }
  }
  (document.activeElement as HTMLElement | null)?.blur();
  const z = document.getElementById('cotes');
  if (!z) return;
  // Une fois les feuilles montées et les animations d'entrée finies.
  setTimeout(() => cotes(z, e.b), 900);
};
