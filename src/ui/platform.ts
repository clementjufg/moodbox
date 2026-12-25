import type { Platform } from '../core/types';
import { PLATFORMS } from '../core/platform';
import { tx } from '../core/i18n';
import { dragSheet, leaveSheet } from './sheet';

/** Feuille « Tu écoutes sur… » : appelle onPick avec la plateforme, ou rien si on ferme. */
export function openPlatformSheet(host: HTMLElement, onPick: (p: Platform) => void): void {
  const prev = document.activeElement as HTMLElement | null;
  const ov = document.createElement('div');
  ov.className = 'pf-ov';
  ov.innerHTML =
    '<div class="pf-sheet" role="dialog" aria-modal="true" aria-labelledby="pf-t">' +
    '<h2 class="pf-t" id="pf-t">' + tx('Tu écoutes sur…') + '</h2>' +
    '<p class="pf-sub">' + tx('Chaque titre s’ouvrira directement dans ton appli.') + '</p>' +
    '<div class="pf-list">' +
    (Object.keys(PLATFORMS) as Platform[]).map((p) => '<button type="button" class="btn pf-btn" data-pf="' + p + '">' + PLATFORMS[p] + '</button>').join('') +
    '</div><button type="button" class="btn ghost pf-cancel" data-pf-x>' + tx('Annuler') + '</button>' +
    '<p class="pf-note">' + tx('Modifiable à tout moment dans Profil.') + '</p></div>';
  host.appendChild(ov);

  const close = (p?: Platform) => {
    document.removeEventListener('keydown', kd);
    leaveSheet(ov);
    prev?.focus();
    if (p) onPick(p);
  };
  const kd = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', kd);
  ov.addEventListener('click', (e) => {
    e.stopPropagation();
    const t = e.target as Element, b = t.closest('[data-pf]');
    if (b) close(b.getAttribute('data-pf') as Platform);
    else if (t.closest('[data-pf-x]') || t === ov) close();
  });
  dragSheet(ov, () => close());
  (ov.querySelector('[data-pf]') as HTMLElement).focus({ preventScroll: true });
}
