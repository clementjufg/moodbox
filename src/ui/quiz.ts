import { reduceMotion } from '../core/constants';
import { lang, tx } from '../core/i18n';
import { histoire } from '../core/histoires';
import { setStatusBar, syncStatusBar, tap } from '../core/native';
import { enonce, NB, questionsDuJour, quizFait, repond, reponses, termine, type Resultat } from '../core/quiz';
import { NB_VINYLES, nbVinyles, nomVinyle, prochain, suivant, type Gain } from '../core/vinyles';
import { esc } from '../core/utils';
import { canMove } from './covers';
import { DESSINS } from './dessins';
import { disque } from './disque';

/** Carte de l'accueil ; le quiz fait, elle mène à la collection. */
export function quizCard(): string {
  const fait = quizFait();
  return '<button type="button" class="hj-card qz-card" ' + (fait ? 'data-tab="collection"' : 'data-quiz aria-haspopup="dialog"') + '>' + disque(suivant(), false, 'qz-d') +
    '<span><small>' + (fait ? tx('Quiz du jour fait') : tx('Le quiz du jour')) + '</small><b>' + (fait ? tx('Prochain quiz demain') : tx('3 questions, 1 vinyle à gagner')) + '</b></span></button>';
}

/** Tuile de l'accueil du téléphone ; le quiz fait, elle mène aussi à la collection. */
export function quizCourt(): string {
  const fait = quizFait();
  return '<button type="button" class="jr quiz" ' + (fait ? 'data-tab="collection"' : 'data-quiz aria-haspopup="dialog"') + '><span>Quiz</span><b>' + (fait ? tx('À demain') : tx('{0} questions', NB)) + '</b></button>';
}

/** « 12 vinyles sur 60 ». */
export const compte = (): string => { const n = nbVinyles(); return n === 1 ? tx('1 vinyle sur {0}', NB_VINYLES) : tx('{0} vinyles sur {1}', n, NB_VINYLES); };
/** Ce qui reste avant le prochain logo ; vide quand tout est débloqué. */
export function resteAvant(): string {
  const p = prochain();
  return !p ? '' : p.reste > 1 ? tx('{0} dans {1} vinyles', tx('Logo {0}', tx(p.lot.nom)), p.reste) : tx('{0} au prochain vinyle', tx('Logo {0}', tx(p.lot.nom)));
}
/** Après un gain : « 12 vinyles sur 60. Logo Cuir dans 3 vinyles. » */
export function suite(g: Gain): string {
  const l = g.logos.map((x) => tx('Logo {0}', tx(x.nom))).join(', ');
  return compte() + '. ' + (l ? tx('Débloqué : {0}.', l) : resteAvant() && resteAvant() + '.');
}

const typo = (s: string): string => esc(lang !== 'fr' ? s : s.replace(/« /g, '«\u00a0').replace(/ ([»:;?!])/g, '\u00a0$1').replace(/(\d) (?=\d)/g, '$1\u00a0'));

/** Ouvre le quiz en plein écran. onDone : le vinyle vient d'être rangé ; onShare : ouvre la feuille de partage. */
export function openQuiz(host: HTMLElement, onDone: () => void, onShare: (r: Resultat) => void): void {
  if (host.querySelector('.hj-ov') || quizFait()) return;
  const qs = questionsDuJour(), prev = document.activeElement as HTMLElement | null, ov = document.createElement('div');
  ov.className = 'hj-ov qz-ov' + (canMove() ? '' : ' still');
  ov.setAttribute('role', 'dialog');
  ov.setAttribute('aria-modal', 'true');
  ov.setAttribute('aria-label', tx('Le quiz du jour'));
  let at = reponses().length, raf = 0, res: Resultat | null = null;

  const page = (bg: string, html: string) => {
    cancelAnimationFrame(raf);
    ov.style.background = bg;
    ov.style.color = '#1b1d1f';
    ov.innerHTML = '<div class="hj-seg" role="img" aria-label="' + tx('Question {0} sur {1}', Math.min(at + 1, NB), NB) + '">' + qs.map((_, i) => '<i' + (i <= at ? ' class="on"' : '') + '></i>').join('') + '</div>' +
      '<div class="hj-top"><span>' + tx('Le quiz du jour') + '</span><button type="button" data-hj-x aria-label="' + tx('Fermer le quiz') + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div>' + html;
    ov.scrollTop = 0;
    void setStatusBar(false);
    ov.querySelector<HTMLElement>('h2')!.focus({ preventScroll: true });
  };

  const question = () => {
    const q = qs[at], [t, a, b, c] = enonce(q);
    page(histoire(q.h)?.pages.find((p) => p.art === q.art)?.bg ?? '#9cc2ff', '<div class="hj-art ' + q.art + '">' + DESSINS[q.art].svg() + '</div><h2 class="hj-h" tabindex="-1">' + typo(t) + '</h2>' +
      '<div class="qz-a">' + [a, b, c].map((x, i) => '<button type="button" data-qz="' + i + '"><span>' + typo(x) + '</span></button>').join('') + '</div><div class="qz-e" role="status"></div>');
    if (!canMove()) return;
    const step = DESSINS[q.art].move(ov.querySelector<SVGElement>('.hj-art svg')!);
    let t0 = 0;
    const tick = (ts: number) => { if (!ov.isConnected) return; t0 ||= ts; step((ts - t0) / 1000); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
  };

  const reponse = (i: number) => {
    const q = qs[at];
    repond(i);
    ov.querySelectorAll<HTMLButtonElement>('.qz-a button').forEach((b, j) => {
      b.disabled = true;
      b.className = j === q.r ? 'ok' : j === i ? 'ko' : 'nn';
      if (j === q.r || j === i) b.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" role="img" aria-label="' + (j === q.r ? tx('Bonne réponse') : tx('Mauvaise réponse')) + '"><path d="' + (j === q.r ? 'M4 13l5 5L20 6' : 'M6 6l12 12M18 6L6 18') + '"/></svg>');
    });
    ov.querySelector('.qz-e')!.innerHTML = '<p><b>' + (i === q.r ? tx('Bien vu.') : tx('Raté.')) + '</b> ' + typo(enonce(q)[4]) + '</p>';
    ov.querySelector('.qz-e')!.insertAdjacentHTML('afterend', '<div class="hj-act"><button type="button" class="btn" data-qz-go>' + (at < NB - 1 ? tx('Question suivante') : tx('Voir mon vinyle')) + '</button></div>');
    ov.querySelector<HTMLElement>('[data-qz-go]')!.focus({ preventScroll: true });
  };

  const gain = () => {
    res ??= termine();
    const r = res;
    page(r.dore ? '#f3eee6' : '#9cc2ff', '<p class="hj-small qz-s">' + (r.bonnes > 1 ? tx('{0} bonnes réponses sur {1}', r.bonnes, NB) : tx('{0} bonne réponse sur {1}', r.bonnes, NB)) + '</p>' +
      '<h2 class="hj-title" tabindex="-1">' + (r.dore ? tx('Vinyle doré gagné') : r.neuf ? tx('Vinyle gagné') : tx('Ta collection est complète')) + '</h2><div class="qz-w">' + disque(r.v, r.dore) + '</div>' +
      '<p class="hj-h qz-m">' + nomVinyle(r.v) + '</p><p class="hj-small">' + suite(r) + '</p>' +
      '<div class="hj-act"><button type="button" class="btn" data-tab="' + (r.logos.length ? 'rewards">' + tx('Récompenses') : 'collection">' + tx('Ma collection')) + '</button><button type="button" class="btn" data-qz-share>' + tx('Partager') + '</button></div>');
    tap();
    onDone();
  };
  const draw = () => (at < NB ? question() : gain());

  const close = (still = false) => {
    document.removeEventListener('keydown', kd);
    cancelAnimationFrame(raf);
    ov.inert = true;
    void syncStatusBar();
    (prev?.isConnected ? prev : document.querySelector<HTMLElement>('.qz-card'))?.focus({ preventScroll: true });
    if (still || reduceMotion() || typeof ov.animate !== 'function') { ov.remove(); return; }
    ov.animate([{ transform: 'none' }, { transform: 'translateY(100%)' }], { duration: 300, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }).onfinish = () => ov.remove();
  };
  const kd = (e: KeyboardEvent) => {
    if (host.querySelector('.pf-ov')) return; // une feuille est ouverte par-dessus
    if (e.key === 'Escape') close();
    else if (e.key === 'Tab') {
      const f = [...ov.querySelectorAll<HTMLElement>('button:not(:disabled)')], i = f.indexOf(document.activeElement as HTMLElement);
      if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
    }
  };
  document.addEventListener('keydown', kd);

  ov.addEventListener('click', (e) => {
    const t = e.target as Element, a = t.closest('[data-qz]');
    if (a && !(a as HTMLButtonElement).disabled) reponse(+a.getAttribute('data-qz')!);
    else if (t.closest('[data-qz-go]')) { at++; draw(); }
    else if (t.closest('[data-qz-share]')) onShare(res!);
    else if (t.closest('[data-hj-x]')) close(!e.isTrusted);
    else if (t.closest('[data-tab]')) close(true); // app.ts ouvre ensuite l'écran
  });
  let x0 = 0, y0 = 0;
  ov.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  ov.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    if (dy > 90 && dy > Math.abs(dx) * 1.5 && ov.scrollTop <= 0) { e.preventDefault(); close(); }
  }, { passive: false });

  host.appendChild(ov);
  draw();
  if (!reduceMotion() && typeof ov.animate === 'function') ov.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 400, easing: 'cubic-bezier(.32,.72,0,1)' });
}
