import type { Tab } from './core/types';
import { ENERGY, items, ROW_NAMES, ROW_SKINS, RS, reduceMotion, type Skin } from './core/constants';
import { loadPrefs, prefs, savePrefs, setPref, st, suitTelephone, type Snapshot } from './core/state';
import { $, bpmRange } from './core/utils';
import { onLang, tx, type Lang } from './core/i18n';
import { avecBac, boutonsLcd, ecranBac, onLargeur, petitEcran, poseBac, quitteBac, screenBac, suitLecture, universDuMoment } from './ui/bac';
import { drawCovers } from './ui/covers';
import { fermeLecteur, joueMood, joueTitre, lecteurOuvert } from './ui/lecteur-web';
import { openIntro, type IntroExit } from './ui/intro';
import { openConnexion, openPlatformSheet } from './ui/platform';
import { linkOn, playlistOn, trackOf } from './core/platform';
import { loadContenus, majContenus } from './core/contenus';
import { loadLiens, majLiens } from './core/liens';
import type { Platform, Track } from './core/types';
import { frame, initScope, readScope, resizeScope, scopeTarget } from './ui/scope';
import {
  favMoodBtn, filteredTracks, pickSurprise, screenLibrary, screenMix, screenMoods, screenPlaylist, screenProfile, screenSearch, screenStyle, screenSurprise, screenUnivers, searchHtml, wishMail, tracksHtml, univers,
} from './ui/screens';
import { clearPlayed, favLabel, pushPlayed, refOf, toggleFav } from './core/library';
import { compteApple, deconnecteApple } from './core/apple-web';
import { closePlayer, control, current, enEntier, now, onPlayer, openNow, playHere, playsHere, refresh } from './core/player';
import { markPlaying, openPlayerSheet, renderPlayer } from './ui/player';
import { openLaunch } from './ui/launch';
import { onRemoteChange, startSync } from './core/account';
import { exportData, openDelete, openSignIn, openSignOut } from './ui/account';
import { mixUrl, moodUrl, parseHash } from './core/share';
import { openShareSheet } from './ui/share';
import { openHistoire } from './ui/histoire';
import { openQuiz, suite } from './ui/quiz';
import { screenCollection, screenRewards } from './ui/collection';
import { choisitVinyle, estOuvert, gagneGeste, LOGOS, nomVinyle } from './core/vinyles';
import { NB, type Resultat } from './core/quiz';
import { openAnniversaires } from './ui/anniversaires';
import { askNotifs, isNative, litLogo, logoActuel, onNotif, onWidgetMood, planNotifs, poseLogo, syncStatusBar, tap } from './core/native';
import { age, ANNIV, annivAVenir } from './core/anniversaires';
import type { Anniversaire } from './data/anniversaires';
import { hj, histoire, histoireDuJour, histoiresChangees, loadHistoires, onHistoires, programme, regle, stylesChanges, trieHeures } from './core/histoires';
import type { Histoire } from './data/histoires';
import { drop } from './core/vault';
import { isField, loadProfile, netUrl, NETS, profile, setField, toggleTaste, type Net } from './core/profile';
import { mxAfter, mxClick, mxGenerate, mxRestore, mxs, mxSave, mxText } from './moodmix/ui';

/* ---------- Interface ---------- */

/** Interface active : choisie dans Style, sinon celle de l'univers affiché. */
function skinFor(): Skin {
  if (prefs.skin !== 'auto') return prefs.skin;
  if (st.tab === 'mix' && mxs.step === 'result' && mxs.res) return ROW_SKINS[Math.floor(mxs.res.dom / RS)];
  if (avecBac()) return 'club'; // le bac garde un cadre neutre : chaque univers y porte déjà son look
  return ROW_SKINS[['moods', 'univers', 'collection', 'rewards'].includes(st.tab) ? st.row : Math.floor(st.sel / RS)];
}

function applySkin(): void {
  const s = skinFor();
  if (document.documentElement.getAttribute('data-skin') !== s) {
    document.documentElement.setAttribute('data-skin', s);
    requestAnimationFrame(() => { readScope(); drawCovers(); void syncStatusBar(); });
  }
}

/** Écran LCD du haut : code, nom et tempo du mood (ou du MoodMix). */
function renderTop(): void {
  if (st.tab === 'mix') {
    $('lcd-b').innerHTML = '';
    const done = mxs.step === 'result' && mxs.res;
    $('llab').textContent = 'MoodMix';
    $('lcode').textContent = '';
    $('lname').textContent = done ? mxs.res!.label : 'MoodMix';
    $('lbpm').textContent = mxs.step === 'result' ? tx('100 titres') : '';
    scopeTarget(items[done ? mxs.res!.dom : st.sel], false);
    return;
  }
  if (avecBac()) { ecranAccueil(); return; }
  $('lcd-b').innerHTML = '';
  const m = items[st.sel], sp = st.tab === 'surprise' ? st.sp : null;
  const lcd = (lab: string, mid: string, name: string, right: string) => {
    $('llab').textContent = lab; $('lcode').textContent = mid; $('lname').textContent = name; $('lbpm').textContent = right;
  };
  if (sp) lcd(tx('Surprise'), '', m.tracks[sp.n].title, m.tracks[sp.n].artist);
  else if (st.tab === 'playlist') lcd('Mood', ENERGY[m.energy] || '', m.name, m.bpm ? m.bpm + ' BPM' : '');
  else {
    // Accueil, recherche, réglages : on affiche l'univers, pas une playlist au hasard.
    const list = items.slice(st.row * RS, st.row * RS + RS), es = list.map((x) => x.energy);
    const lo = ENERGY[Math.min(...es)], hi = ENERGY[Math.max(...es)];
    lcd(tx('Univers'), lo === hi ? lo : lo + ' → ' + hi, ROW_NAMES[st.row], bpmRange(list) + ' BPM');
  }
  scopeTarget(m);
}

/** Accueil du téléphone : l'écran LCD s'allume quand un titre joue ou attend d'être repris. */
function ecranAccueil(): void {
  const e = ecranBac(), app = $('app'), change = app.classList.contains('lcd-off') === !!e;
  app.classList.toggle('lcd-off', !e);
  if (change) resizeScope();
  const pose = (id: string, s: string) => { if ($(id).textContent !== s) $(id).textContent = s; }; // lu par VoiceOver seulement s'il change
  pose('llab', e?.etat ?? ''); pose('lcode', ''); pose('lname', e?.titre ?? ''); pose('lbpm', '');
  const b = $('lcd-b'), focus = b.contains(document.activeElement) ? document.activeElement!.className : '';
  b.innerHTML = boutonsLcd();
  if (focus) b.querySelector<HTMLElement>('.' + focus)?.focus();
  if (e) scopeTarget(items[e.mood]);
}

function renderTabs(): void {
  // Une page de mood ou Ma sélection s'ouvrent depuis Moods ou Profil : l'onglet de départ reste allumé.
  const own = st.tab === 'style' || st.hist[0]?.tab === 'profile';
  const cur = own ? 'profile' : ['playlist', 'univers', 'library', 'collection', 'rewards'].includes(st.tab) ? 'moods' : st.tab;
  document.querySelectorAll('.tabbar [data-tab]').forEach((b) => {
    if (b.getAttribute('data-tab') === cur) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  });
  $('uni').innerHTML = univers();
}

const SCREENS: Record<Tab, () => string> = {
  moods: screenMoods, playlist: screenPlaylist, mix: screenMix, search: screenSearch, surprise: screenSurprise, profile: screenProfile, style: screenStyle, library: screenLibrary, collection: screenCollection, rewards: screenRewards, univers: screenUnivers,
};

export type Anim = 'in' | 'back' | 'fade';

/**
 * Redessine l'écran. Avec anim, la navigation est animée : View Transitions si le navigateur
 * les connaît (fondu entre interfaces compris), sinon une animation CSS de l'écran seul.
 */
export function render(scrollTo = 0, anim?: Anim): void {
  const vt = (document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void>; finished: Promise<void> } }).startViewTransition;
  if (anim && vt && !reduceMotion()) {
    document.documentElement.dataset.vt = anim;
    const t = vt.call(document, () => draw(scrollTo));
    // Un tap rapide en lance une autre : la précédente est sautée, ce n'est pas une erreur.
    t.ready.catch(() => {});
    t.finished.catch(() => {}).finally(() => { if (document.documentElement.dataset.vt === anim) delete document.documentElement.dataset.vt; });
    return;
  }
  draw(scrollTo);
  const sc = $('screen');
  sc.classList.remove('slide-in', 'slide-back', 'fade-in');
  if (anim && !reduceMotion()) { void sc.offsetWidth; sc.classList.add(anim === 'in' ? 'slide-in' : anim === 'back' ? 'slide-back' : 'fade-in'); }
}

function draw(scrollTo: number): void {
  if (st.tab === 'surprise' && !st.sp) pickSurprise();
  const bac = avecBac(), app = $('app'), avant = app.classList.contains('bac-on');
  quitteBac(); // avant de toucher à la page : plus aucun défilement de l'ancien écran n'est écouté
  app.classList.toggle('bac-on', bac);
  if (!bac) app.classList.remove('lcd-off');
  applySkin();
  renderTop();
  if (avant !== bac) resizeScope();
  renderTabs();
  const sc = $('screen');
  sc.dataset.ecran = st.tab;
  sc.innerHTML = bac ? screenBac() : SCREENS[st.tab]();
  sc.scrollTop = scrollTo;
  compactTop(sc.scrollTop > 40);

  // Garde l'univers actif visible dans la barre d'univers.
  const rw = sc.querySelector<HTMLElement>('.rows'), on = rw?.querySelector<HTMLElement>('[aria-pressed="true"]');
  if (rw && on) rw.scrollLeft = Math.max(0, on.offsetLeft - rw.offsetLeft - 14);

  $('tq')?.addEventListener('input', (e) => { st.tq = (e.target as HTMLInputElement).value; $('tl').innerHTML = tracksHtml(filteredTracks()); markPlaying(); });
  $('tq')?.addEventListener('focus', () => setTimeout(raiseFilter, 240)); // après le dépliage
  $('sq')?.addEventListener('input', (e) => { st.q = (e.target as HTMLInputElement).value; $('sres').innerHTML = searchHtml(); markPlaying(); requestAnimationFrame(drawCovers); });
  // Synchrone : la capture de la transition doit voir les pochettes déjà dessinées.
  drawCovers();
  if (bac) poseBac(sc, openUnivers, openMood);
  markPlaying();
  if (st.tab === 'mix') requestAnimationFrame(() => mxAfter(sc, mxs, '--accent'));
}

/* ---------- Navigation ---------- */

function snap(): Snapshot {
  return { tab: st.tab, row: st.row, sel: st.sel, q: st.q, tq: st.tq, sp: st.sp, scroll: $('screen').scrollTop };
}

/** Mémorise le dernier écran pour le retrouver à la prochaine ouverture. */
function remember(): void {
  prefs.last = { tab: ['mix', 'surprise', 'univers', 'collection', 'rewards'].includes(st.tab) ? 'moods' : st.tab === 'style' ? 'profile' : st.tab, row: st.row, sel: st.sel };
  savePrefs();
}

/** Grille des 10 moods d'un univers, depuis le bac. */
function openUnivers(r: number): void {
  st.hist.push(snap());
  st.row = r;
  st.tab = 'univers';
  render(0, 'in');
}

/** Un titre est lancé : il rejoint les écoutes récentes, et c'est lui qu'on reprendra. */
function note(t: Listenable): void {
  pushPlayed(t);
  const r = refOf(t);
  if (r) { prefs.reprise = r; savePrefs(); }
  setTimeout(() => { if (avecBac()) ecranAccueil(); }); // après l'ouverture du lien touché, qui est peut-être sur l'écran LCD
}

function openMood(i: number): void {
  st.hist.push(snap());
  if (st.hist.length > 20) st.hist.shift();
  st.sel = i;
  st.row = Math.floor(i / RS);
  st.tq = '';
  st.tqOpen = false;
  st.tab = 'playlist';
  prefs.recent = [i].concat((prefs.recent || []).filter((x) => x !== i)).slice(0, 8);
  remember();
  render(0, 'in');
}

/** Amène un morceau de la playlist affichée à l'écran et le surligne. */
function montre(morceau: string): void {
  setTimeout(() => {
    const li = [...document.querySelectorAll<HTMLElement>('#screen li a[data-listen]')].find((a) => trackOf(+a.dataset.listen!)?.title === morceau)?.closest('li');
    li?.classList.add('ici');
    li?.scrollIntoView({ block: 'center' });
  }, 400);
}

/** Anniversaire touché : ouvre le mood de l'artiste, à la hauteur de son morceau. */
function openAnniv(cle: string): boolean {
  const k = cle.indexOf('/'), i = items.findIndex((m) => m.id === cle.slice(0, k));
  if (i < 0) return false;
  closeSheets();
  openMood(i);
  montre(cle.slice(k + 1));
  return true;
}

function goBack(): void {
  const p = st.hist.pop();
  if (!p) { st.tab = st.tab === 'style' ? 'profile' : st.tab === 'rewards' ? 'collection' : 'moods'; st.row = Math.floor(st.sel / RS); render(0, 'back'); return; }
  Object.assign(st, { tab: p.tab, row: p.row, sel: p.sel, q: p.q, tq: p.tq, sp: p.sp });
  render(p.scroll, 'back');
}

function introClose(exit: IntroExit): void {
  document.documentElement.removeAttribute('data-skin');
  if (typeof exit === 'number') {
    st.row = exit;
    st.sel = exit * RS;
    st.tab = 'moods';
    remember();
  } else if (exit === 'mix') st.tab = 'mix';
  else if (exit) { st.sp = null; st.tab = 'surprise'; }
  render();
  readScope();
}

function startMixGeneration(): void {
  render();
  setTimeout(() => {
    if (st.tab !== 'mix') return;
    mxGenerate(mxs, items, RS);
    render();
  }, reduceMotion() ? 150 : 1200);
}

const MX_SEL = '[data-mx-ev],[data-mx-ans],[data-mx-back],[data-mx-edit],[data-mx-next],[data-mx-prev],[data-mx-go],[data-mx-regen],[data-mx-copy],[data-mx-save],[data-mx-share],[data-mx-recent]';

function onMixClick(mb: Element): void {
  const a = mxClick(mxs, mb), note = document.getElementById('mx-note');
  const say = (s: string) => { if (note) note.textContent = s; };
  if (a === 'render') render();
  else if (a === 'stay') render($('screen').scrollTop);
  else if (a === 'gen') startMixGeneration();
  else if (a === 'copy') {
    navigator.clipboard?.writeText(mxText(mxs)).then(() => say(tx('Liste copiée.')), () => say(tx('Copie impossible ici.'))) ?? say(tx('Copie impossible ici.'));
  } else if (a === 'save') say({ ok: tx('Mix gardé dans Ma sélection.'), full: tx('Tu as déjà 30 mixes : supprimes-en un dans Ma sélection.'), fail: tx('Impossible de garder le mix ici.') }[mxSave(mxs)]);
  else if (a === 'share' && mxs.res && mxs.ev) {
    const r = mxs.res, sub = tx('{0} titres', r.tracks.length) + ' · ' + r.comp.length + (r.comp.length > 1 ? ' moods' : ' mood');
    openShareSheet($('app'), {
      heading: tx('Partager ce mix'), sub: r.label + ' · ' + tx('{0} titres', r.tracks.length), linkTitle: 'MoodMix · ' + r.label, url: mixUrl(mxs.ev, mxs.ans, r),
      file: 'mood-box-moodmix.png', geste: 'mood', kicker: tx('Mon MoodMix'), title: r.label.replace(' · ', '\u00a0· '), // le point ne commence jamais une ligne
      mood: items[r.dom], meta: sub,
    });
  } else if (a === 'recent' && mxRestore(mxs, mb.getAttribute('data-mx-recent') || '')) render();
}

type Listenable = NonNullable<ReturnType<typeof trackOf>>;

/** Suite de la lecture : la liste touchée, sinon (hasard, surprise) le mood du titre dans le désordre. */
function queueFor(a: Element, t: Listenable): Listenable[] {
  const suite = a.getAttribute('data-suite');
  if (suite) return items[+suite].tracks; // « Écouter » du bac : tout le mood, dans l'ordre
  const list = a.closest('ol');
  if (list) return [...list.querySelectorAll('a[data-listen]')].map((x) => trackOf(+(x.getAttribute('data-listen') ?? -1))).filter((x): x is Listenable => !!x);
  const ref = refOf(t), rest: Track[] = ref ? items[ref.i].tracks.filter((x) => x !== t) : [];
  for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; }
  return [t, ...rest];
}

function onClick(e: MouseEvent): void {
  const target = e.target as Element;
  if (target.closest('button,a,[role="button"]')) tap();
  if (target.closest('[data-intro]')) { openIntro($('app'), introClose, { surprise: true, mix: true, askPlatform: true, onPlatform: (p) => openConnexion(p, $('app')) }); return; }
  const listen = target.closest('a[data-listen]');
  if (listen) {
    const tr = trackOf(+(listen.getAttribute('data-listen') ?? -1));
    if (tr && prefs.platform) note(tr);
    if (tr?.sp && lecteurOuvert() && !playsHere(tr)) { // le lecteur de la page est ouvert : le titre y joue, sans nouvel onglet
      e.preventDefault();
      if (!prefs.platform) note(tr);
      const l = items[st.sel].tracks, k = st.tab === 'playlist' ? l.findIndex((x) => x === tr) : -1;
      joueTitre(tr as Track, k < 0 ? [] : l.slice(k + 1));
      return;
    }
    if (tr && playsHere(tr)) {
      e.preventDefault();
      if (lecteurOuvert()) fermeLecteur(); // jamais deux musiques à la fois
      if (now && !now.note && now.id === tr.am) control('toggle');
      else void playHere(tr, queueFor(listen, tr));
      return;
    }
  }
  const ici = target.closest('[data-ici]');
  if (ici) {
    const m = items[+(ici.getAttribute('data-ici') ?? 0)], t = m.tracks.find(playsHere);
    if (t) { note(t); if (lecteurOuvert()) fermeLecteur(); void playHere(t, m.tracks); }
    else { if (now) closePlayer(); joueMood(m); }
    return;
  }
  if (target.closest('[data-sp-x]')) { fermeLecteur(); return; }
  if (target.closest('[data-apple-compte]')) {
    const redessine = () => render($('screen').scrollTop);
    if (!compteApple()) openConnexion('apple', $('app'), redessine);
    else { if (now) closePlayer(); deconnecteApple().then(() => { redessine(); toast(tx('Apple Music est déconnecté.')); }, () => toast(tx('Apple Music ne répond pas. Réessaie plus tard.'))); }
    return;
  }
  const pb = target.closest('[data-pl]');
  if (pb) {
    const a = pb.getAttribute('data-pl');
    if (a === 'open') openNow();
    else if (a === 'entier') void enEntier();
    else if (a === 'sheet') openPlayerSheet($('app'), openMood);
    else if (a === 'close') closePlayer();
    else control(a as 'toggle' | 'next' | 'previous');
    return;
  }
  const fav = target.closest('[data-fav]');
  if (fav) { onFav(fav.getAttribute('data-fav') || ''); return; }
  if (target.closest('[data-hj]')) { lireHistoire(); return; }
  if (target.closest('[data-quiz]')) { openQuiz($('app'), () => { if (st.tab === 'moods' || st.tab === 'collection') render($('screen').scrollTop); }, partageQuiz); return; }
  const dq = target.closest('[data-vinyle]');
  if (dq) { choisitVinyle(+(dq.getAttribute('data-vinyle') ?? -1)); render($('screen').scrollTop); return; }
  if (target.closest('[data-insta]')) { // le lien s'ouvre tout seul
    const g = gagneGeste('insta');
    if (g) { toast(tx('Vinyle gagné : {0}', nomVinyle(g.v)) + '. ' + suite(g)); render($('screen').scrollTop); }
    return;
  }
  const lg = target.closest('[data-logo]');
  if (lg) { void changeLogo(lg.getAttribute('data-logo') || ''); return; }
  if (target.closest('[data-anniv]')) { openAnniversaires($('app'), partageAnniv); return; }
  const set = target.closest('[data-hj-set],[data-hj-n]');
  if (set) { void onHistoireSet(set); return; }
  const sh = target.closest('[data-share]');
  if (sh) {
    const i = +(sh.getAttribute('data-share') || '').slice(2), m = items[i];
    openShareSheet($('app'), {
      heading: tx('Partager ce mood'), sub: m.name + ' · ' + tx('{0} titres', m.tracks.length), linkTitle: m.name + ' · Mood Box', url: moodUrl(i),
      file: 'mood-box-' + m.id + '.png', geste: 'mood', kicker: tx('En ce moment, j’écoute'), title: m.name, mood: m,
    });
    return;
  }
  if (target.closest('[data-filter]')) { toggleFilter(); return; }
  if (target.closest('[data-clear-played]')) { clearPlayed(); prefs.reprise = null; savePrefs(); render($('screen').scrollTop); return; }
  const acc = target.closest('[data-acc]');
  if (acc) { onAccount(acc.getAttribute('data-acc') || ''); return; }
  const mix = target.closest('[data-mix]');
  if (mix) {
    if (!mxRestore(mxs, mix.getAttribute('data-mix') || '')) return;
    st.tab = 'mix';
    render(0, 'in');
    return;
  }
  const md = target.closest('[data-mix-drop]');
  if (md) { drop('x', md.getAttribute('data-mix-drop') || ''); render($('screen').scrollTop); return; }
  if (listen && !prefs.platform) {
    // Premier titre : on demande la plateforme, puis on ouvre le morceau dessus.
    e.preventDefault();
    const tr = trackOf(+(listen.getAttribute('data-listen') ?? -1)), queue = tr ? queueFor(listen, tr) : [], suite = listen.getAttribute('data-suite');
    openPlatformSheet($('app'), (p) => {
      setPlatform(p);
      if (!tr) return;
      note(tr);
      openConnexion(p, $('app'), () => {
        if (playsHere(tr)) void playHere(tr, queue);
        else window.open((suite && playlistOn(p, items[+suite])) || linkOn(p, tr), '_blank', 'noopener');
      });
    });
    return;
  }
  const pl = target.closest('a[data-playlist]');
  if (pl && !prefs.platform) {
    e.preventDefault();
    const m = items[+(pl.getAttribute('data-playlist') ?? -1)];
    openPlatformSheet($('app'), (p) => {
      setPlatform(p);
      const href = m && playlistOn(p, m);
      if (href) window.open(href, '_blank', 'noopener');
    });
    return;
  }
  if (st.tab === 'mix') {
    const mb = target.closest(MX_SEL);
    if (mb) { onMixClick(mb); return; }
  }
  // « button[data-skin] » : <html> porte aussi data-skin, un toucher dans le vide ne doit pas compter comme un choix.
  if (target.closest('[data-wish][aria-disabled="true"]')) { e.preventDefault(); document.querySelector<HTMLElement>('[data-pr="wish"]')?.focus(); return; }
  const taste = target.closest('[data-taste]');
  if (taste) { taste.setAttribute('aria-pressed', String(toggleTaste(taste.getAttribute('data-taste') || ''))); stylesChanges(); refreshWish(); return; }
  const t = target.closest('[data-back],[data-tab],[data-row],[data-open],[data-again],button[data-skin],[data-anim],[data-platform],[data-lang]');
  if (!t) return;
  if (t.hasAttribute('data-back')) { goBack(); return; }
  if (t.hasAttribute('data-again')) { st.sp = null; render(); return; }
  if (t.hasAttribute('data-skin')) { setPref('skin', t.getAttribute('data-skin') as Skin | 'auto'); render($('screen').scrollTop); return; }
  if (t.hasAttribute('data-lang')) { setPref('lang', t.getAttribute('data-lang') as Lang); render($('screen').scrollTop); return; }
  if (t.hasAttribute('data-platform')) { const p = t.getAttribute('data-platform') as Platform; setPlatform(p); openConnexion(p, $('app'), () => render($('screen').scrollTop)); return; }
  if (t.hasAttribute('data-anim')) { setPref('anim', !prefs.anim); if (!prefs.anim) frame(1.5, true); render($('screen').scrollTop); return; }
  if (t.hasAttribute('data-row')) {
    st.row = +(t.getAttribute('data-row') ?? 0);
    st.sel = st.row * RS;
    if (t.closest('#uni')) { st.tab = 'moods'; st.hist = []; }
    remember();
    render(t.closest('#uni') ? 0 : $('screen').scrollTop, 'fade');
    return;
  }
  if (t.hasAttribute('data-open')) {
    openMood(+(t.getAttribute('data-open') ?? 0));
    return;
  }

  const tab = t.getAttribute('data-tab') as Tab, inTabBar = !!t.closest('.tabbar');
  if (inTabBar && tab === st.tab && tab !== 'surprise') {
    // Retouche l'onglet actif : retour en arrière ou remontée en haut.
    if (st.hist.length && tab === 'playlist') { goBack(); return; }
    $('screen').scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  // Depuis Profil et Ma collection, les écrans ouverts s'empilent : « retour » y ramène.
  if (!inTabBar && (st.tab === 'profile' || st.tab === 'collection')) { st.hist.push(snap()); st.tab = tab; remember(); render(0, 'in'); return; }
  st.hist = [];
  if (tab === 'surprise') { st.sp = null; st.tab = 'surprise'; render(0, 'fade'); return; }
  st.tab = tab;
  remember();
  render(0, 'fade');
}

/** Ouvre une histoire (celle du jour par défaut), avec sa feuille de partage. */
function lireHistoire(choix?: Histoire): void {
  openHistoire($('app'), (h, i) => openShareSheet($('app'), {
    heading: tx('Partager l’histoire'), sub: h.title, linkTitle: h.title + ' · Mood Box', url: moodUrl(i),
    file: 'mood-box-histoire-' + h.id + '.png', geste: 'histoire', kicker: tx('L’histoire du jour'), title: h.title, mood: items[i], meta: h.track + ' · ' + items[i].name,
  }), choix);
}

let toastT = 0;
/** Petit message au-dessus des onglets, lu aussi par VoiceOver ; il part tout seul. */
function toast(s: string): void {
  const el = $('toast');
  clearTimeout(toastT);
  el.textContent = s;
  el.classList.add('on');
  toastT = window.setTimeout(() => { el.classList.remove('on'); el.textContent = ''; }, 4500);
}

async function changeLogo(id: string): Promise<void> {
  const l = LOGOS.find((x) => x.id === id);
  if (!l || !estOuvert(l) || id === logoActuel()) return;
  const ok = await poseLogo(id).then(() => true, () => false);
  if (st.tab !== 'rewards') return;
  render($('screen').scrollTop);
  if (!ok) $('logo-note').textContent = tx('Le logo n’a pas pu changer. Réessaie dans un instant.');
}

/** Partage du score : le lien ouvre le mood de la première question. */
function partageQuiz(r: Resultat): void {
  const m = items[r.mood], score = tx('{0} sur {1}', r.bonnes, NB);
  openShareSheet($('app'), {
    heading: tx('Partager mon score'), sub: score + ' · ' + nomVinyle(r.v), linkTitle: tx('Quiz du jour : {0}', score) + ' · Mood Box', url: moodUrl(r.mood),
    file: 'mood-box-quiz.png', kicker: tx('Le quiz du jour'), title: score, mood: m, meta: (r.dore ? tx('Vinyle doré') : tx('Vinyle')) + ' · ' + nomVinyle(r.v),
  });
}

/** Partage d'un anniversaire : le lien ouvre le mood sur le morceau. */
function partageAnniv(a: Anniversaire): void {
  const i = items.findIndex((m) => m.id === a.mood), n = items[i].tracks.findIndex((t) => t.title === a.track), titre = tx('{0} fête ses {1} ans', a.nom, age(a));
  openShareSheet($('app'), {
    heading: tx('Partager l’anniversaire'), sub: titre, linkTitle: titre + ' · ' + a.track, url: moodUrl(i, n),
    file: 'mood-box-anniversaire.png', geste: 'anniv', kicker: tx('Anniversaire du jour'), title: titre.replace(/ (\d+)( |$)/, (_, n, f) => '\u00a0' + n + (f && '\u00a0')), mood: items[i],
    anniv: { age: age(a), track: a.track, artist: items[i].tracks[n].artist }, note: tx('Pour le son, ajoute « {0} » avec le sticker Musique d’Instagram.', a.track),
  });
}

/** Réglages des histoires : accueil, notification, nombre par jour. */
async function onHistoireSet(b: Element): Promise<void> {
  const n = b.getAttribute('data-hj-n'), k = b.getAttribute('data-hj-set');
  let refus = false;
  if (n) regle({ n: +n });
  else if (k === 'show' || k === 'annivShow' || k === 'quizShow') regle({ [k]: !hj[k] });
  else if (k !== 'notif' && k !== 'anniv') return;
  else if (hj[k]) regle({ [k]: false });
  else if (await askNotifs().catch(() => false)) regle({ [k]: true });
  else refus = true;
  if (st.tab !== 'style') return;
  render($('screen').scrollTop);
  if (refus) $(k === 'anniv' ? 'anniv-note' : 'hj-note').textContent = tx('Les notifications sont bloquées. Autorise-les dans l’app Réglages de ton iPhone, rubrique Mood Box, puis réessaie.');
}

/** Heure d'une histoire : gardée à chaque cran, sans redessiner pour ne pas fermer le sélecteur d'iOS. */
function onHistoireAt(e: Event): void {
  const el = e.target as HTMLInputElement, i = el.dataset?.hjAt;
  if (!i) return;
  const m = /^(\d\d):(\d\d)/.exec(el.value);
  if (m && i === 'anniv') regle({ annivAt: +m[1] * 60 + +m[2] });
  else if (m) regle({ at: hj.at.map((v, j) => (j === +i ? +m[1] * 60 + +m[2] : v)) });
}

/** Saisie finie : heures remises dans l'ordre, note de doublon à jour, champ vidé rempli à nouveau. */
function onHistoireAtEnd(e: Event): void {
  if (!(e.target as HTMLElement).dataset?.hjAt) return;
  setTimeout(() => {
    if (st.tab !== 'style' || document.activeElement?.matches('[data-hj-at]')) return;
    trieHeures();
    render($('screen').scrollTop);
  });
}

/** Nouveautés du site : liens, histoires, anniversaires. L'accueil se redessine si rien n'est ouvert par-dessus. */
function majSite(): void {
  void majLiens();
  void majContenus().then((change) => {
    if (!change) return;
    histoiresChangees();
    if (st.tab === 'moods' && !document.querySelector('.hj-ov,.pf-ov')) render($('screen').scrollTop);
  });
}

/** Le lecteur a changé : barre, accueil et titre à reprendre suivent. */
function lecture(): void {
  renderPlayer();
  const t = now?.playing ? current() : null, r = t && refOf(t);
  if (r && (r.i !== prefs.reprise?.i || r.n !== prefs.reprise.n)) { prefs.reprise = r; savePrefs(); }
  if (avecBac() && $('app').classList.contains('bac-on')) { ecranAccueil(); suitLecture(); }
}

let planT = 0;
/** Textes posés dans index.html, et notifications déjà programmées : ils suivent la langue. */
onLang((l) => {
  document.documentElement.lang = l;
  document.querySelectorAll<HTMLElement>('[data-tx]').forEach((el) => { el.textContent = tx(el.dataset.tx!); });
  document.querySelectorAll<HTMLElement>('[data-tx-label]').forEach((el) => el.setAttribute('aria-label', tx(el.dataset.txLabel!)));
  planHistoires();
});

/** Programme les 30 prochaines histoires et 30 prochains anniversaires (iOS en garde 64) ; regroupe les changements rapprochés. */
function planHistoires(): void {
  if (!isNative()) return;
  clearTimeout(planT);
  planT = window.setTimeout(() => {
    const contes = hj.notif ? programme(30).map(({ t, h }) => ({ t, id: h.id, title: tx('L’histoire du jour') + ' · ' + tx(h.style), body: h.title })) : [];
    planNotifs([...contes, ...(hj.anniv ? annivAVenir(hj.annivAt, 30) : [])]).then((ok) => {
      if (ok || !(hj.notif || hj.anniv)) return;
      // Autorisation retirée dans les Réglages de l'iPhone : l'interrupteur dit la vérité.
      regle({ notif: false, anniv: false });
      if (st.tab === 'style') render($('screen').scrollTop);
    }).catch(() => {});
  }, 400);
}

/** Déplie ou replie le filtre de la playlist (le replier efface la recherche). */
function toggleFilter(): void {
  st.tqOpen = !(st.tqOpen || !!st.tq);
  const wrap = document.getElementById('tq-wrap'), input = $<HTMLInputElement>('tq');
  wrap?.classList.toggle('open', st.tqOpen);
  document.querySelector('[data-filter]')?.setAttribute('aria-expanded', String(st.tqOpen));
  if (st.tqOpen) input?.focus();
  else if (st.tq) { st.tq = ''; if (input) input.value = ''; $('tl').innerHTML = tracksHtml(filteredTracks()); markPlaying(); }
}

/** Remonte le filtre sous la barre de retour : sinon le clavier d'iOS le recouvre. */
function raiseFilter(): void {
  const wrap = document.getElementById('tq-wrap'), sc = $('screen');
  if (!wrap || document.activeElement?.id !== 'tq') return;
  const bar = 60;
  sc.scrollTo({ top: sc.scrollTop + wrap.getBoundingClientRect().top - sc.getBoundingClientRect().top - bar, behavior: reduceMotion() ? 'auto' : 'smooth' });
}

/** Afficheur réduit quand on fait défiler l'écran. */
function compactTop(on: boolean): void {
  document.querySelector('.top')?.classList.toggle('compact', on);
}

/** Bascule un favori ; met à jour tous ses cœurs sans redessiner (sauf dans Ma sélection). */
function onFav(id: string): void {
  const on = toggleFav(id);
  if (st.tab === 'library') { render($('screen').scrollTop); return; }
  document.querySelectorAll('[data-fav="' + id + '"]').forEach((b) => {
    if (b.classList.contains('fav-m')) { b.outerHTML = favMoodBtn(items.findIndex((m) => m.id === id.slice(2))); return; }
    b.setAttribute('aria-pressed', String(on));
    b.setAttribute('aria-label', favLabel(on, b.getAttribute('data-fav-name') || ''));
  });
}

/** Profil : chaque saisie est gardée aussitôt ; les liens des réseaux et le mot à l'équipe suivent. */
function onProfileInput(e: Event): void {
  const el = e.target as HTMLInputElement | HTMLTextAreaElement, f = el.dataset?.pr;
  if (!isField(f)) return;
  setField(f, el.value);
  if (f in NETS) {
    const a = document.querySelector<HTMLAnchorElement>('[data-net="' + f + '"]'), url = netUrl(f as Net);
    if (a) { a.hidden = !url; if (url) a.href = url; }
    el.setAttribute('aria-invalid', String(!!el.value.trim() && !url));
  }
  refreshWish();
}

/** Le mot à l'équipe reprend le texte et les goûts du moment ; inactif tant qu'il est vide. */
function refreshWish(): void {
  const a = document.querySelector<HTMLAnchorElement>('[data-wish]'), empty = !profile.wish.trim();
  if (!a) return;
  a.href = wishMail();
  a.classList.toggle('off', empty);
  a.setAttribute('aria-disabled', String(empty));
}

/** Actions du compte (Profil et Ma sélection). */
function onAccount(a: string): void {
  const app = $('app'), done = () => render($('screen').scrollTop);
  if (a === 'in') openSignIn(app, done);
  else if (a === 'out') openSignOut(app, done);
  else if (a === 'delete') openDelete(app, done);
  else if (a === 'export') void exportData().then((s) => { const n = document.getElementById('ac-note'); if (n) n.textContent = s; });
}

/** Des modifications arrivent d'un autre appareil : redessine, sauf pendant une saisie ou un mix en cours. */
function onRemote(): void {
  if (st.tab === 'mix' || document.activeElement?.matches('input,textarea') || document.querySelector('.pf-ov')) return;
  render($('screen').scrollTop);
}

/** Ouvre un lien partagé (#m/… ou #x/…) ; renvoie false si l'adresse n'en contient pas. */
function openShared(): boolean {
  const s = parseHash(location.hash);
  if (!location.hash) return false;
  history.replaceState(null, '', location.pathname + location.search);
  if (!s) return false;
  st.hist = [];
  if (s.kind === 'univ') {
    st.row = s.r;
    st.sel = s.r * RS;
    st.tab = 'moods';
  } else if (s.kind === 'mood') {
    st.sel = s.i;
    st.row = Math.floor(s.i / RS);
    st.tq = '';
    st.tab = 'playlist';
  } else {
    Object.assign(mxs, { ev: s.ev, ans: s.ans, res: s.res, step: 'result', qi: 2 });
    st.tab = 'mix';
  }
  render();
  if (s.kind === 'mood' && s.titre) montre(s.titre);
  return true;
}

/** Change la plateforme d'écoute et réaffiche les liens sans perdre le défilement. */
function setPlatform(p: Platform): void {
  setPref('platform', p);
  render($('screen').scrollTop);
  // Une histoire ou la feuille des anniversaires, ouverte, n'est pas redessinée : ses liens suivent la nouvelle appli.
  document.querySelectorAll<HTMLAnchorElement>('.hj-row a[data-listen],.an-l a[data-listen]').forEach((a) => { const t = trackOf(+(a.dataset.listen ?? -1)); if (t) a.href = linkOn(p, t); });
}

/** Faire défiler l'écran baisse le clavier, comme dans les apps d'iOS. Pas quand le doigt part du champ : on y déplace le curseur. */
function bindClavier(app: HTMLElement): void {
  let saisie: HTMLElement | null = null, ySaisie = 0;
  app.addEventListener('touchstart', (e) => {
    const a = document.activeElement;
    saisie = a instanceof HTMLElement && a.matches('.screen .field:not([type="time"])') && !a.contains(e.target as Node) ? a : null;
    ySaisie = e.touches[0].clientY;
  }, { passive: true });
  app.addEventListener('touchmove', (e) => { if (saisie && Math.abs(e.touches[0].clientY - ySaisie) > 8) { saisie.blur(); saisie = null; } }, { passive: true });
}

/** Balayage depuis le bord gauche = retour (comme sur iOS). */
function bindSwipeBack(app: HTMLElement): void {
  let sx: number | null = null, sy = 0;
  app.addEventListener('touchstart', (e) => {
    const r = app.getBoundingClientRect(), t = e.touches[0];
    const can = st.tab === 'playlist' || ['univers', 'library', 'style', 'collection', 'rewards'].includes(st.tab) || (st.tab === 'mix' && mxs.step !== 'event' && mxs.step !== 'gen');
    sx = t.clientX - r.left < 28 && can ? t.clientX : null;
    sy = t.clientY;
  }, { passive: true });
  app.addEventListener('touchend', (e) => {
    if (sx === null) return;
    const t = e.changedTouches[0];
    if (t.clientX - sx > 70 && Math.abs(t.clientY - sy) < 60) {
      if (st.tab === 'mix') (document.querySelector('[data-mx-prev]') as HTMLElement | null)?.click();
      else goBack();
    }
    sx = null;
  }, { passive: true });
}

function clock(): void {
  const d = new Date();
  $('clock').textContent = d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0');
}

/* ---------- Démarrage ---------- */

const closeSheets = (): void => document.querySelectorAll('.hj-ov [data-hj-x],.intro-ov [data-i-close],.ps-ov [data-ps-x],.pf-ov [data-pf-x]').forEach((b) => (b as HTMLElement).click());

export function start(): void {
  loadContenus();
  loadPrefs();
  loadLiens();
  loadProfile();
  loadHistoires();
  onHistoires(planHistoires);
  planHistoires();
  clock();
  setInterval(clock, 30000);
  if (prefs.last) {
    st.row = prefs.last.row;
    st.sel = prefs.last.sel;
    st.tab = prefs.last.tab === 'playlist' ? 'moods' : prefs.last.tab === 'style' ? 'profile' : prefs.last.tab;
  } else if (petitEcran()) {
    st.row = universDuMoment();
    st.sel = st.row * RS;
  }
  document.addEventListener('click', onClick);
  document.addEventListener('input', onProfileInput);
  document.addEventListener('change', onHistoireAt);
  document.addEventListener('focusout', onHistoireAtEnd);
  void syncStatusBar();
  // Afficheur réduit au défilement, avec une marge pour éviter le va-et-vient.
  const scr = $('screen'), top = document.querySelector('.top');
  scr.addEventListener('scroll', () => {
    const y = scr.scrollTop, c = top?.classList.contains('compact');
    if (!c && y > 40) compactTop(true);
    else if (c && y < 8) compactTop(false);
  }, { passive: true });
  void litLogo().catch(() => {});
  bindSwipeBack($('app'));
  bindClavier($('app'));
  onRemoteChange(onRemote);
  onPlayer(lecture);
  onLargeur(() => { if (st.tab === 'moods') render(); });
  startSync();
  majSite();
  initScope(items[st.sel]);
  render();
  readScope();
  // Lien partagé : on ouvre directement le mood ou le mix, sans la présentation.
  let direct = openShared();
  // Sur téléphone, le bac se comprend seul : la présentation reste sous le « ? ».
  openLaunch(() => { if (!direct && !petitEcran()) openIntro($('app'), introClose, { surprise: true, mix: true, onPlatform: (p) => openConnexion(p, $('app')) }); });
  onWidgetMood((id) => {
    const i = items.findIndex((m) => m.id === id);
    if (i < 0) return;
    // Widget touché : on va droit au mood, sans présentation ni feuille ouverte.
    direct = true;
    closeSheets();
    openMood(i);
  });
  onNotif((id) => {
    if (id.startsWith(ANNIV)) { direct = openAnniv(id.slice(ANNIV.length)) || direct; return; }
    const h = histoire(id);
    if (!h) return;
    direct = true;
    closeSheets();
    // La feuille précédente se retire d'abord : une seule histoire à la fois.
    setTimeout(() => lireHistoire(h), 350);
  });
  // Ce que montrent les cartes du jour : l'histoire, et la date pour les anniversaires.
  const cartes = () => histoireDuJour().id + new Date().toDateString();
  let vue = cartes();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { vue = cartes(); return; }
    refresh();
    planHistoires();
    majSite();
    // Nouvelle histoire ou nouveau jour pendant l'absence.
    if (cartes() !== vue && st.tab === 'moods' && !document.querySelector('.hj-ov')) render($('screen').scrollTop);
  });
  addEventListener('hashchange', openShared);
  $('app').addEventListener('vinyle', () => { if (st.tab === 'collection') render($('screen').scrollTop); });
  // Langue du téléphone changée app ouverte : on suit, sauf si un drapeau a été choisi.
  addEventListener('languagechange', () => { suitTelephone(); render($('screen').scrollTop); });
  addEventListener('resize', () => { resizeScope(); drawCovers(); });
  document.fonts?.ready.then(drawCovers);
}
