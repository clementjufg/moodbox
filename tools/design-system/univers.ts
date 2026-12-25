// Fiche d'un univers pour le design system : vrais styles de l'appli (app.css), vraies pochettes (src/ui/covers.ts).
// Empaqueté par build.mjs dans project/univers/univers.js, appelé par components/Univers<Nom>/preview.html.
import { paintCover } from '../../src/ui/covers';
import { ENERGY, PALS, ROW_NAMES, ROW_SKINS, RS, SKINS, items, type Skin } from '../../src/core/constants';
import type { Mood } from '../../src/core/types';
import { esc, waveOf, waveY } from '../../src/core/utils';

const line = (d: string, w = 2) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + w + '" aria-hidden="true"><path d="' + d + '"/></svg>';
const full = (d: string) => '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="' + d + '"/></svg>';
const HEART = line('M12 20s-7-4.6-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.4-7 10-7 10z'), PLAY = full('M7 4l13 8-13 8z'), PREV = full('M6 5h3v14H6zM20 5v14L10 12z'), NEXT = full('M15 5h3v14h-3zM4 5l10 7-10 7z'), PAUSE = full('M6 4h4v16H6zM14 4h4v16h-4z'),
  SHARE = line('M12 15V4M8 8l4-4 4 4M5 13v6h14v-6'), SHUFFLE = line('M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3'), BACK = line('M15 5l-7 7 7 7', 2.4), CLOSE = line('M6 6l12 12M18 6L6 18');
const TABS: [string, string][] = [['Moods', 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z'], ['MoodMix', 'M4 17V7l8 5 8-5v10'], ['Recherche', 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M20 20l-4-4'], ['Surprise', 'M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3'], ['Profil', 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5']];
const VARS: [string, string][] = [['bg', 'Fond'], ['card', 'Carte'], ['ink', 'Texte'], ['ink-soft', 'Texte secondaire'], ['accent', 'Accent'], ['accent-ink', 'Texte sur accent'], ['btn', 'Bouton'], ['btn-ink', 'Texte de bouton'], ['lcd', 'Afficheur'], ['lcd-ink', 'Texte afficheur']];

const meter = (e: number) => '<span class="meter">' + [1, 2, 3, 4, 5].map((i) => '<i' + (i <= e ? ' class="on"' : '') + '></i>').join('') + '</span>';
const card = (m: Mood, i: number) => '<button type="button" class="card"><div class="cv"><canvas data-m="' + i + '"></canvas></div><div class="t"><b>' + esc(m.name) + '</b><span>' + meter(m.energy) + esc(m.bpm || '') + ' bpm</span></div></button>';
const track = (m: Mood, n: number, on = false) => { const t = m.tracks[n]; return '<li><span class="n">' + (n + 1) + '</span><span class="x"><b>' + esc(t.title) + '</b><span>' + esc(t.artist) + '</span></span><button type="button" class="fav" aria-pressed="' + on + '" aria-label="Favori">' + HEART + '</button><a href="#" aria-label="Écouter">' + PLAY + '</a></li>'; };
const h = (t: string) => '<p class="u-h">' + t + '</p>';

export function render(skin: Skin): void {
  document.documentElement.dataset.skin = skin;
  const r = ROW_SKINS.indexOf(skin), ms = items.slice(r * RS, r * RS + RS), m = ms[0], cs = getComputedStyle(document.documentElement);
  const v = (n: string) => cs.getPropertyValue('--' + n).trim();
  const fam = (n: string) => v(n).split(',')[0].replace(/["']/g, '');
  const font = (n: string, label: string, sample: string, extra = '') => '<div class="u-f"><span>' + label + '<b>' + fam(n) + '</b></span><p style="font-family:var(--' + n + ');' + extra + '">' + sample + '</p></div>';
  document.body.className = 'u-body';
  document.getElementById('u')!.innerHTML =
    '<div class="u-top3"><section>' + h('Écran') + '<div class="app u-app"><header class="top"><div class="brandline"><b class="brand"><img src="/logo.svg" alt="" width="20" height="20">mood box</b><button type="button" class="help-btn" aria-label="Revoir la présentation">?</button></div>' +
    '<div class="lcd"><div class="lcd-row"><span>Mood</span><b>' + ENERGY[m.energy] + '</b><span class="r">' + esc(m.bpm || '') + ' bpm</span></div><div class="lcd-name">' + esc(m.name) + '</div><div class="scope"><canvas data-scope></canvas></div></div></header>' +
    '<div class="screen"><div class="rows"><button type="button" class="rowtab" aria-pressed="true">' + esc(ROW_NAMES[r]) + '</button><button type="button" class="rowtab" aria-pressed="false">Autre univers</button></div>' +
    '<h2 class="rowtitle">' + esc(ROW_NAMES[r]) + '</h2><div class="grid u-grid">' + card(ms[0], r * RS) + card(ms[1], r * RS + 1) + '</div></div>' +
    '<nav class="tabbar">' + TABS.map(([t, d], i) => '<button type="button" class="tab"' + (i ? '' : ' aria-current="page"') + '>' + line(d) + t + '</button>').join('') + '</nav></div></section>' +
    '<section>' + h('Composants') + '<div class="app u-app"><div class="screen"><div class="navbar"><button type="button" class="nav-back">' + BACK + 'Moods</button><span class="nav-title">' + esc(ROW_NAMES[r]) + '</span></div>' +
    '<h2 class="pname">' + esc(m.name) + '</h2><p class="pdesc">' + esc(m.desc) + '</p><div class="pmeta">' + meter(m.energy) + ENERGY[m.energy] + ' · ' + esc(m.bpm || '') + ' bpm</div>' +
    '<div class="pact"><a class="btn play" href="#">' + PLAY + 'Playlist</a><a class="btn" href="#">' + SHUFFLE + 'Au hasard</a><button type="button" class="btn icon" aria-label="Partager">' + SHARE + '</button></div>' +
    '<ol class="tl">' + track(m, 0, true) + track(m, 1) + '</ol><div class="res-h" style="margin-top:12px">Libellé de section</div>' +
    '<button type="button" class="lib-link">' + HEART + '<span><b>Ma sélection</b><span>Tes favoris, tes mixes et tes écoutes</span></span><i>›</i></button>' +
    '<input class="field" placeholder="Mood, artiste ou titre" aria-label="Champ">' +
    '<div class="toggle"><span>Oscilloscope animé</span><button type="button" class="sw-btn" role="switch" aria-checked="true" aria-label="Oscilloscope animé"></button></div></div>' +
    '<section class="player"><button type="button" class="pl-t"><b>' + esc(m.tracks[0].title) + '</b><span>' + esc(m.tracks[0].artist) + '</span></button><button type="button" class="pl-btn" aria-label="Titre précédent">' + PREV + '</button><button type="button" class="pl-btn" data-pl="toggle" aria-label="Pause">' + PAUSE + '</button><button type="button" class="pl-btn" aria-label="Titre suivant">' + NEXT + '</button><button type="button" class="pl-btn pl-x" aria-label="Fermer">' + CLOSE + '</button><i class="pl-bar" style="transform:scaleX(.4)"></i></section></div></section>' +
    '<section>' + h('Logo de l’univers') + '<div class="u-l"><i></i><i></i><i></i></div>' + h('Typographies') + font('display', 'Titres', esc(ROW_NAMES[r]), 'font-style:var(--display-style);font-weight:var(--display-weight);text-transform:var(--display-tt);letter-spacing:var(--display-ls);font-size:25px;line-height:30px') +
    font('body', 'Texte', 'Une humeur, une playlist.', 'font-size:16px;line-height:22px') + font('lcdfont', 'Afficheur', '70–95 bpm', 'font-size:20px;line-height:24px') +
    h('Couleurs') + '<div class="u-c">' + VARS.map(([n, l]) => '<div><i style="background:var(--' + n + ')"></i><span>' + l + '<code>' + v(n) + '</code></span></div>').join('') + '</div>' +
    '</section></div>' + h('Les 10 moods : pochette, énergie, couleurs') +
    '<div class="u-m">' + ms.map((x, i) => { const p = PALS[(x.pal | 0) % PALS.length]; return '<div><canvas data-m="' + (r * RS + i) + '"></canvas><b>' + esc(x.name) + '</b><span>' + ENERGY[x.energy] + ' · ' + esc(x.bpm || '') + ' bpm</span><span class="u-p"><i style="background:' + p[0] + '"></i><code>' + p[0] + '</code><i style="background:' + p[1] + '"></i><code>' + p[1] + '</code></span></div>'; }).join('') + '</div>';
  const paint = () => {
    document.querySelectorAll<HTMLCanvasElement>('canvas').forEach((c) => {
      const w = c.clientWidth || 100, hh = c.clientHeight || 100, d = Math.max(2, devicePixelRatio || 1), g = c.getContext('2d')!;
      c.width = w * d; c.height = hh * d; g.setTransform(d, 0, 0, d, 0, 0);
      if (c.dataset.m) { paintCover(g, w, hh, items[+c.dataset.m]); return; }
      g.strokeStyle = v('lcd-ink'); g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath();
      for (let x = 0; x <= w; x++) { const y = hh / 2 - waveY(waveOf(m), (x / w) * 5, 1.3) * hh * 0.32; if (x) g.lineTo(x, y); else g.moveTo(x, y); }
      g.stroke();
    });
  };
  paint();
  document.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('a')) e.preventDefault(); });
}
(window as unknown as { MoodUnivers: typeof render }).MoodUnivers = render;
