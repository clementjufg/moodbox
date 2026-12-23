import { now } from '../core/player';
import { esc } from '../core/utils';

const svg = (d: string): string => '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="' + d + '"/></svg>';
const PLAY = 'M7 4l13 8-13 8z', PAUSE = 'M6 4h4.5v16H6zM13.5 4H18v16h-4.5z';
const PREV = 'M5 5h2.5v14H5zM20 5v14L9 12z', NEXT = 'M16.5 5H19v14h-2.5zM4 5l11 7-11 7z';

const btn = (act: string, label: string, d: string): string =>
  '<button type="button" class="pl-btn" data-pl="' + act + '" aria-label="' + label + '">' + svg(d) + '</button>';

/** Lecteur réduit, au-dessus des onglets ; caché tant que rien n'est lancé. */
export function renderPlayer(): void {
  const el = document.getElementById('player');
  if (!el) return;
  el.hidden = !now;
  if (!now) el.innerHTML = '';
  else {
    const had = el.contains(document.activeElement) ? document.activeElement?.getAttribute('data-pl') : null;
    el.innerHTML = '<button type="button" class="pl-t" data-pl="open" aria-label="Ouvrir ' + esc(now.title) + ' dans Apple Music"><b>' + esc(now.title) + '</b><span role="status">' +
      esc(now.note || (now.loading ? 'Chargement…' : now.artist)) + '</span></button>' +
      btn('previous', 'Titre précédent', PREV) + btn('toggle', now.playing ? 'Pause' : 'Lecture', now.playing ? PAUSE : PLAY) +
      btn('next', 'Titre suivant', NEXT) +
      '<button type="button" class="pl-btn pl-x" data-pl="close" aria-label="Arrêter et fermer le lecteur"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
    if (had) el.querySelector<HTMLElement>('[data-pl="' + had + '"]')?.focus();
  }
  markPlaying();
}

/** Repère dans les listes le titre en cours : son bouton devient pause. */
export function markPlaying(): void {
  document.querySelectorAll<HTMLElement>('.tl a[data-am],.mx-list a[data-am]').forEach((a) => {
    const on = !!now && a.dataset.am === now.id;
    if (on === a.hasAttribute('aria-current') && !on) return;
    a.toggleAttribute('aria-current', on);
    if (on) a.setAttribute('aria-current', 'true');
    a.querySelector('path')?.setAttribute('d', on && now!.playing ? PAUSE : PLAY);
  });
}
