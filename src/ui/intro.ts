import { syncStatusBar } from '../core/native';
import { items, LETTERS, ROW_NAMES, ROW_SKINS, RS, SKINS, SW, reduceMotion } from '../core/constants';
import { PLATFORMS } from '../core/platform';
import { prefs, setPref } from '../core/state';
import { lang, tx } from '../core/i18n';
import type { Platform } from '../core/types';
import { esc, totalTracks, waveOf, waveY } from '../core/utils';

/** false : fermée ; true : Surprise ; 'mix' : MoodMix ; nombre : univers choisi. */
export type IntroExit = false | true | 'mix' | number;

/**
 * Page d'accueil animée : les interfaces défilent, l'oscilloscope joue un mood
 * au hasard et les compteurs montent. « Entrer » mène au choix de l'univers, puis de l'appli de musique
 * (étape sautée si elle est déjà choisie, sauf avec askPlatform). « MoodMix » et « Surprise » y vont directement.
 */
export function openIntro(host: HTMLElement, onClose: (exit: IntroExit) => void, opts: { surprise?: boolean; mix?: boolean; askPlatform?: boolean; onPlatform?: (p: Platform) => void } = {}): void {
  const red = reduceMotion();
  const tot = totalTracks(items);
  const tick = items.map((m) => esc(m.name)).join('<i>✦</i>');
  const ov = document.createElement('div');
  ov.className = 'intro-ov';
  ov.setAttribute('role', 'dialog');
  ov.setAttribute('aria-modal', 'true');
  ov.setAttribute('aria-labelledby', 'i-title');
  ov.innerHTML = '<div class="intro-card">' +
    '<button type="button" class="i-x" data-i-close aria-label="' + tx('Fermer la présentation') + '">×</button>' +
    '<div class="i-kicker"><img class="i-logo" src="/logo.svg" alt="" width="16" height="16"><b class="i-brand">mood box</b> · ' + tx('le jukebox à humeurs') + '</div>' +
    '<h2 class="i-title" id="i-title">' + tx('Une humeur, une playlist.') + '</h2>' +
    '<p class="i-sub"><b id="i-n1">0</b> moods · <b id="i-n2">0</b> ' + tx('titres') + ' · <b>' + ROW_SKINS.length + '</b> ' + tx('ambiances') + '</p>' +
    '<div class="i-scope" aria-hidden="true"><div class="i-lab"><span id="i-code"></span><span id="i-mood"></span></div><canvas id="i-cv"></canvas></div>' +
    '<div class="i-rows" aria-hidden="true">' + ROW_SKINS.map((_, r) => '<span data-r="' + r + '">' + LETTERS[r] + '</span>').join('') + '</div>' +
    '<ol class="i-steps">' +
    '<li data-s="0"><span class="num">1</span><span><b>' + tx('Entre dans la Mood Box') + '</b><small>' + tx('100 moods de 100 titres triés à la main.') + '</small></span></li>' +
    '<li data-s="1"><span class="num">2</span><span><b>' + tx('Choisis ton univers') + '</b><small>' + tx('10 univers, chacun avec son look.') + '</small></span></li>' +
    '<li data-s="3"><span class="num">3</span><span><b>' + tx('Choisis ton appli de musique') + '</b><small>' + tx('Apple Music, Spotify ou Deezer.') + '</small></span></li>' +
    '</ol>' +
    '<div class="i-ticker" aria-hidden="true"><div>' + tick + '<i>✦</i>' + tick + '<i>✦</i></div></div>' +
    '<div class="i-cta"><button type="button" class="btn play" data-i-enter>' + tx('Entrer dans la Mood Box') + '</button>' +
    (opts.mix ? '<button type="button" class="btn" data-i-mix>' + tx('Créer un MoodMix') + '</button>' : '') +
    (opts.surprise ? '<button type="button" class="btn ghost" data-i-surprise>' + tx('Surprise') + '</button>' : '') + '</div>' +
    '</div>';
  host.appendChild(ov);

  const cv = ov.querySelector('#i-cv') as HTMLCanvasElement;
  const g = cv.getContext('2d') as CanvasRenderingContext2D;
  let k = 0, step = 0, timer = 0, raf = 0, ink = '#ff6a33', mood = items[0];
  const t0 = performance.now();

  const size = () => { const d = devicePixelRatio || 1; cv.width = cv.clientWidth * d; cv.height = cv.clientHeight * d; g.setTransform(d, 0, 0, d, 0, 0); };
  const setSkin = () => {
    document.documentElement.setAttribute('data-skin', ROW_SKINS[k]);
    const idx = k * RS + Math.floor(Math.random() * RS);
    mood = items[idx] || items[0];
    (ov.querySelector('#i-code') as HTMLElement).textContent = ROW_NAMES[k];
    (ov.querySelector('#i-mood') as HTMLElement).textContent = mood.name;
    ov.querySelectorAll('.i-rows span').forEach((s) => s.classList.toggle('on', +(s.getAttribute('data-r') ?? -1) === k));
    ov.querySelectorAll('.i-steps li').forEach((li, i) => li.classList.toggle('on', i === step));
    requestAnimationFrame(() => { ink = getComputedStyle(document.documentElement).getPropertyValue('--lcd-ink').trim() || ink; void syncStatusBar(); });
  };
  const draw = (ts: number) => {
    const W = cv.clientWidth, H = cv.clientHeight, t = (ts - t0) / 1000;
    if (!W) return;
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = 'rgba(0,0,0,' + (red ? 1 : 0.3) + ')';
    g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'source-over';
    const w = waveOf(mood), e = mood.energy || 3, amp = H * 0.3 * (0.7 + e * 0.06), cyc = 2 + e, spd = 0.08 + e * e * 0.06;
    g.strokeStyle = ink; g.lineWidth = 2; g.shadowColor = ink; g.shadowBlur = 8;
    g.beginPath();
    if (w === 'lissajous') {
      for (let i = 0; i <= 360; i++) {
        const s = (i / 360) * Math.PI * 2, x = W / 2 + Math.sin(3 * s + t * 0.8) * W * 0.32, y = H * 0.58 + Math.sin(2 * s) * H * 0.3;
        if (i) g.lineTo(x, y); else g.moveTo(x, y);
      }
    } else {
      for (let x = 0; x <= W; x += 2) {
        const y = H * 0.58 - waveY(w, (x / W) * cyc - t * spd, t) * amp;
        if (x) g.lineTo(x, y); else g.moveTo(x, y);
      }
    }
    g.stroke();
    g.shadowBlur = 0;
    if (!red) raf = requestAnimationFrame(draw);
  };
  const count = (sel: string, to: number, ms: number) => {
    const el = ov.querySelector(sel) as HTMLElement, s0 = performance.now();
    const f = (n: number) => {
      const p = Math.min(1, (n - s0) / ms);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))).toLocaleString(lang);
      if (p < 1 && !red) requestAnimationFrame(f); else el.textContent = to.toLocaleString(lang);
    };
    f(s0);
  };

  size();
  setSkin();
  count('#i-n1', items.length, 900);
  count('#i-n2', tot, 1600);
  if (red) draw(performance.now());
  else {
    raf = requestAnimationFrame(draw);
    timer = window.setInterval(() => { k = (k + 1) % ROW_SKINS.length; step = (step + 1) % 3; setSkin(); }, 2600);
  }

  /** Univers choisi à l'étape 2 : fermer à l'étape 3 le garde. */
  let row: number | null = null;
  const kd = (e: KeyboardEvent) => { if (e.key === 'Escape') close(false); };
  function close(exit: IntroExit) {
    clearInterval(timer);
    cancelAnimationFrame(raf);
    ov.remove();
    document.removeEventListener('keydown', kd);
    onClose(exit === false && row !== null ? row : exit);
  }
  /** Troisième écran, aux couleurs de l'univers choisi : dans quelle appli écouter. */
  function pickPlatform(r: number) {
    row = r;
    const card = ov.querySelector('.intro-card') as HTMLElement;
    document.documentElement.setAttribute('data-skin', prefs.skin === 'auto' ? ROW_SKINS[r] : prefs.skin);
    void syncStatusBar();
    card.classList.add('i-app');
    card.innerHTML = '<button type="button" class="i-x" data-i-close aria-label="' + tx('Fermer la présentation') + '">×</button>' +
      '<div class="i-kicker">' + esc(ROW_NAMES[r]) + ' · ' + tx('étape {0}', 3) + '</div><h2 class="i-title" id="i-title">' + tx('Tu écoutes sur…') + '</h2>' +
      '<p class="i-psub">' + tx('C’est ton abonnement qui lance les titres. Modifiable à tout moment dans Profil.') + '</p>' +
      '<div class="pf-list" role="group" aria-labelledby="i-title">' + (Object.keys(PLATFORMS) as Platform[]).map((p) =>
        '<button type="button" class="btn pf-btn" data-i-pf="' + p + '"' + (prefs.platform === p ? ' aria-current="true"' : '') + '>' + PLATFORMS[p] + '</button>').join('') + '</div>' +
      '<div class="i-cta i-next"><button type="button" class="btn ghost" data-i-back>' + tx('Changer d’univers') + '</button>' +
      '<button type="button" class="btn ghost" data-i-close>' + tx('Plus tard') + '</button></div>';
    ov.scrollTop = 0;
    (card.querySelector('[aria-current],.pf-btn') as HTMLElement | null)?.focus();
  }
  /** Deuxième écran : on choisit son univers. L'écran garde un style fixe ; chaque univers montre ses couleurs. */
  function pickUniverse() {
    row = null;
    clearInterval(timer);
    cancelAnimationFrame(raf);
    const card = ov.querySelector('.intro-card') as HTMLElement;
    document.documentElement.setAttribute('data-skin', 'club');
    void syncStatusBar();
    card.classList.add('i-pick');
    card.classList.remove('i-app');
    card.innerHTML = '<button type="button" class="i-x" data-i-close aria-label="' + tx('Fermer la présentation') + '">×</button>' +
      '<div class="i-kicker">Mood Box · ' + tx('étape {0}', 2) + '</div><h2 class="i-title" id="i-title">' + tx('Choisis ton univers.') + '</h2>' +
      '<p class="i-psub">' + tx('Chacun a son look. Tu pourras en changer à tout moment.') + '</p>' +
      '<div class="i-univ" role="group" aria-labelledby="i-title">' + ROW_NAMES.map((n, r) =>
        '<button type="button" class="i-u" data-i-row="' + r + '"><span class="l">' + LETTERS[r] + '</span><span class="tx"><b>' + esc(n) +
        '</b><small>' + tx('Interface {0}', SKINS[ROW_SKINS[r]]) + ' · ' + RS + ' moods</small></span><span class="sw" aria-hidden="true">' +
        SW[ROW_SKINS[r]].map((c) => '<i style="background:' + c + '"></i>').join('') + '</span></button>').join('') + '</div>';
    ov.scrollTop = card.scrollTop = 0;
    (card.querySelector('.i-u') as HTMLElement | null)?.focus({ preventScroll: true });
  }
  document.addEventListener('keydown', kd);
  ov.addEventListener('click', (e) => {
    const t = e.target as Element;
    const u = t.closest('[data-i-row]');
    const pf = t.closest('[data-i-pf]');
    if (u) {
      const r = +(u.getAttribute('data-i-row') ?? 0);
      if (opts.askPlatform || !prefs.platform) pickPlatform(r);
      else close(r);
    } else if (pf) {
      const p = pf.getAttribute('data-i-pf') as Platform;
      setPref('platform', p);
      close(false);
      opts.onPlatform?.(p);
    } else if (t.closest('[data-i-back]')) pickUniverse();
    else if (t.closest('[data-i-enter]')) pickUniverse();
    else if (t.closest('[data-i-close]')) close(false);
    else if (t.closest('[data-i-surprise]')) close(true);
    else if (t.closest('[data-i-mix]')) close('mix');
    else if (t === ov) close(false);
  });
  setTimeout(() => (ov.querySelector('.btn.play') as HTMLElement | null)?.focus(), 60);
}
