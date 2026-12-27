import { accountEmail, askCode, deleteAccount, exportAccount, messageOf, signIn, signOut } from '../core/account';
import { isNative, WEB_URL } from '../core/native';
import { pageUrl } from '../core/pages';
import { tx } from '../core/i18n';
import { esc } from '../core/utils';
import { leaveSheet } from './sheet';

/** Feuille du bas : renvoie l'élément et sa fermeture. Suit le clavier d'iOS pour rester visible. */
export function sheet(host: HTMLElement, html: string, onClose?: () => void): { el: HTMLElement; close: () => void } {
  const prev = document.activeElement as HTMLElement | null, vv = window.visualViewport;
  const ov = document.createElement('div');
  ov.className = 'pf-ov';
  ov.innerHTML = '<div class="pf-sheet" role="dialog" aria-modal="true" aria-labelledby="ac-t">' + html + '</div>';
  host.appendChild(ov);
  const fit = () => {
    const kb = vv ? Math.max(0, Math.round(ov.parentElement!.getBoundingClientRect().bottom - vv.height - vv.offsetTop)) : 0;
    ov.style.paddingBottom = kb > 80 ? kb + 'px' : '';
  };
  const kd = (e: KeyboardEvent) => {
    if (e.key === 'Escape') close();
    if (e.key !== 'Tab') return;
    const f = [...ov.querySelectorAll<HTMLElement>('button:not([disabled]),input,a[href]')];
    const i = f.indexOf(document.activeElement as HTMLElement);
    if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0]?.focus(); }
  };
  const close = () => {
    document.removeEventListener('keydown', kd);
    vv?.removeEventListener('resize', fit);
    vv?.removeEventListener('scroll', fit);
    leaveSheet(ov);
    prev?.isConnected && prev.focus();
    onClose?.();
  };
  document.addEventListener('keydown', kd);
  vv?.addEventListener('resize', fit);
  vv?.addEventListener('scroll', fit);
  ov.addEventListener('click', (e) => {
    e.stopPropagation();
    if (e.target === ov || (e.target as Element).closest('[data-x]')) close();
  });
  return { el: ov, close };
}

const cancel = (): string => '<button type="button" class="btn ghost pf-cancel" data-x>' + tx('Annuler') + '</button>';

/** Connexion en deux temps : e-mail, puis code reçu. */
export function openSignIn(host: HTMLElement, onDone: () => void): void {
  // L'ancienne adresse ne peut pas ouvrir de session : on passe sur la bonne.
  if (location.hostname.endsWith('.workers.dev')) { location.href = WEB_URL + 'app'; return; }
  let email = '';
  const s = sheet(host, '');
  const box = s.el.querySelector<HTMLElement>('.pf-sheet')!;

  /** Envoie un formulaire en bloquant le bouton ; affiche l'erreur sous le champ. */
  const bind = (busy: string, run: () => Promise<void>) => {
    const form = box.querySelector('form')!, btn = form.querySelector<HTMLButtonElement>('[type="submit"]')!, note = box.querySelector<HTMLElement>('.ac-err')!;
    const input = form.querySelector('input')!, label = btn.textContent;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (btn.disabled) return;
      btn.disabled = true; btn.textContent = busy; note.textContent = '';
      input.removeAttribute('aria-invalid');
      try { await run(); } catch (err) {
        note.textContent = messageOf(err);
        input.setAttribute('aria-invalid', 'true');
        input.select();
      } finally { btn.disabled = false; btn.textContent = label; }
    });
    input.focus({ preventScroll: true });
    return { form, input };
  };

  const stepEmail = () => {
    box.innerHTML = '<h2 class="pf-t" id="ac-t">' + tx('Retrouve tes favoris partout') + '</h2><p class="pf-sub">' + tx('Entre ton e-mail, on t’envoie un code. Pas de mot de passe.') + '</p>' +
      '<form novalidate><input class="field" id="ac-mail" type="email" inputmode="email" autocomplete="email" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send" placeholder="' + tx('ton@email.fr') + '" aria-label="' + tx('Adresse e-mail') + '" aria-describedby="ac-err" value="' + esc(email) + '">' +
      '<p class="ac-err" id="ac-err" role="alert"></p><button type="submit" class="btn play pf-btn ac-go">' + tx('Recevoir le code') + '</button></form>' + cancel() +
      '<p class="pf-note">' + tx('On garde ton e-mail, tes favoris, tes écoutes récentes, tes mixes et tes réglages. Rien n’est revendu. À partir de 15 ans.') + ' <a href="' + pageUrl('confidentialite') + '" target="_blank" rel="noopener">' + tx('Confidentialité') + '</a></p>';
    const { input } = bind(tx('Envoi…'), async () => { email = input.value.trim(); await askCode(email); stepCode(); });
  };

  const stepCode = () => {
    box.innerHTML = '<h2 class="pf-t" id="ac-t">' + tx('Entre ton code') + '</h2><p class="pf-sub">' + tx('Envoyé à {0}. Valable 10 minutes. Pense à regarder dans les indésirables.', esc(email)) + '</p>' +
      '<form novalidate><input class="field ac-code" id="ac-code" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]*" enterkeyhint="done" placeholder="000000" aria-label="' + tx('Code à 6 chiffres') + '" aria-describedby="ac-err">' +
      '<p class="ac-err" id="ac-err" role="alert"></p><button type="submit" class="btn play pf-btn ac-go">' + tx('Se connecter') + '</button></form>' +
      '<button type="button" class="btn ghost pf-cancel" data-back-mail>' + tx('Changer d’e-mail ou renvoyer') + '</button>' + cancel();
    const { form, input } = bind(tx('Connexion…'), async () => { await signIn(email, input.value); s.close(); onDone(); });
    input.addEventListener('input', () => {
      input.value = input.value.replace(/\D/g, '');
      if (input.value.length === 6) form.requestSubmit();
    });
    box.querySelector('[data-back-mail]')!.addEventListener('click', stepEmail);
  };
  stepEmail();
}

/** Confirmation d'une action sur le compte. */
function confirmSheet(host: HTMLElement, title: string, text: string, label: string, busy: string, run: () => Promise<void>, onDone: () => void): void {
  const s = sheet(host, '<h2 class="pf-t" id="ac-t">' + title + '</h2><p class="pf-sub">' + text + '</p><p class="ac-err" role="alert"></p><button type="button" class="btn play pf-btn ac-go">' + label + '</button>' + cancel());
  const go = s.el.querySelector<HTMLButtonElement>('.ac-go')!, err = s.el.querySelector<HTMLElement>('.ac-err')!;
  go.addEventListener('click', async () => {
    go.disabled = true; go.textContent = busy; err.textContent = '';
    try { await run(); s.close(); onDone(); } catch (e) { err.textContent = messageOf(e); go.disabled = false; go.textContent = label; }
  });
  s.el.querySelector<HTMLElement>('[data-x]')!.focus({ preventScroll: true });
}

export const openSignOut = (host: HTMLElement, onDone: () => void): void => confirmSheet(host, tx('Se déconnecter ?'),
  tx('Tes favoris, tes mixes et tes réglages restent dans ton compte. Ils sont retirés de cet appareil, ton profil aussi.'), tx('Se déconnecter'), tx('Déconnexion…'), signOut, onDone);

export const openDelete = (host: HTMLElement, onDone: () => void): void => confirmSheet(host, tx('Supprimer ton compte ?'),
  tx('Le compte {0}, tes favoris, tes écoutes et tes mixes sont effacés de nos serveurs et de cet appareil, comme ton profil. Tes autres appareils seront déconnectés. C’est définitif.', esc(accountEmail())), tx('Supprimer mon compte'), tx('Suppression…'), deleteAccount, onDone);

/** Remet à l'utilisateur une copie de ses données (fichier sur le site, partage dans l'app). */
export async function exportData(): Promise<string> {
  try {
    const txt = JSON.stringify(await exportAccount(), null, 2);
    if (isNative()) { await navigator.share({ title: tx('Mes données Mood Box'), text: txt }).catch(() => {}); return ''; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' }));
    a.download = 'moodbox-mes-donnees.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
    return tx('Fichier téléchargé.');
  } catch (e) { return messageOf(e); }
}
