import { canStory, isNative, openStory } from '../core/native';
import { tx } from '../core/i18n';
import { shareLink, shareNote } from '../core/share';
import { gagneGeste, nomVinyle, peutGagner, suivant, type Geste } from '../core/vinyles';
import { esc } from '../core/utils';
import { sheet } from './account';
import { disque, vinyle } from './disque';
import { suite } from './quiz';
import { dragSheet } from './sheet';
import { storyImage, type Story } from './story';

export interface ShareItem extends Story { heading: string; sub: string; linkTitle: string; url: string; file: string; /** Conseil en plus, sous le mode d'emploi. */ note?: string; /** Ce partage peut donner un vinyle. */ geste?: Geste }

/** Pages de partage officielles : la personne relit et publie elle-même. */
const NETWORKS: Record<string, (title: string, url: string) => string> = {
  Facebook: (_, u) => 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(u),
  X: (t, u) => 'https://x.com/intent/post?text=' + encodeURIComponent(t) + '&url=' + encodeURIComponent(u),
  WhatsApp: (t, u) => 'https://wa.me/?text=' + encodeURIComponent(t + ' ' + u),
};

const base64 = (b: Blob): Promise<string> => new Promise((ok, ko) => {
  const r = new FileReader();
  r.onload = () => ok(String(r.result).split(',')[1] || '');
  r.onerror = () => ko(r.error);
  r.readAsDataURL(b);
});

/** Feuille « Partager » : image pour une story, lien, ou image à garder. */
export function openShareSheet(host: HTMLElement, it: ShareItem): void {
  let file: File | null = null, src = '', b64 = '';
  const s = sheet(host,
    '<h2 class="pf-t" id="ac-t">' + esc(it.heading) + '</h2><p class="pf-sub">' + esc(it.sub) + '</p>' +
    (it.geste && peutGagner(it.geste) ? '<p class="sh-vy" role="status">' + disque(suivant(), false, 'vy-r') + '<span><b>' + tx('Partage et gagne un vinyle') + '</b></span></p>' : '') +
    '<div class="sh"><div class="sh-img"><img alt="' + tx('Aperçu de l’image à partager') + '" hidden></div><div class="sh-acts">' +
    '<button type="button" class="btn play pf-btn" data-sh="image" disabled>' + tx('Story Instagram') + '</button>' +
    '<button type="button" class="btn pf-btn" data-sh="link">' + tx('Envoyer le lien') + '</button>' +
    '<button type="button" class="btn pf-btn" data-sh="save" disabled>' + tx('Garder l’image') + '</button>' +
    '</div></div><div class="pf-seg sh-nets" role="group" aria-label="' + tx('Partager le lien sur') + '">' +
    Object.entries(NETWORKS).map(([n, u]) => '<a class="btn" href="' + esc(u(it.linkTitle, it.url)) + '" target="_blank" rel="noopener">' + n + '</a>').join('') +
    '</div><p class="sh-note" role="status">' + tx('Story : choisis Instagram dans le menu. Le lien est copié, colle-le avec le sticker Lien.') + '</p>' + (it.note ? '<p class="sh-note">' + esc(it.note) + '</p>' : '') +
    '<button type="button" class="btn ghost pf-cancel" data-x>' + tx('Annuler') + '</button>',
    () => { if (src) setTimeout(() => URL.revokeObjectURL(src), 1000); });
  const q = <T extends HTMLElement>(sel: string) => s.el.querySelector<T>(sel);
  // Un vinyle quand le partage part : l'app ne sait pas, et ne cherche pas à savoir, s'il est publié. Copier ou garder l'image ne compte pas.
  const parti = (): boolean => {
    const g = it.geste && gagneGeste(it.geste), el = q('.sh-vy');
    if (g && el) el.innerHTML = vinyle(g.v, 'vy-r') + '<span><b>' + tx('Vinyle gagné : {0}', nomVinyle(g.v)) + '</b>' + suite(g) + '</span>';
    if (g) host.dispatchEvent(new Event('vinyle'));
    return !!g;
  };
  const say = (t: string) => { q('.sh-note')!.textContent = t; };
  const image = q<HTMLButtonElement>('[data-sh="image"]')!, save = q<HTMLButtonElement>('[data-sh="save"]')!;

  // Prête avant le geste : iOS refuse un partage qui attend trop après le toucher.
  Promise.all([storyImage(it), canStory()]).then(async ([blob, direct]) => {
    if (direct) b64 = await base64(blob);
    if (!s.el.isConnected) return;
    file = new File([blob], it.file, { type: 'image/png' });
    src = URL.createObjectURL(blob);
    const img = q<HTMLImageElement>('.sh-img img')!;
    img.src = src;
    img.hidden = false;
    if (b64) say(tx('Dans la story, ajoute le sticker Lien et colle. Rien à coller ? Reviens ici : le lien sera copié.'));
    if (b64 || navigator.canShare?.({ files: [file] })) image.disabled = false;
    else { image.remove(); save.classList.add('play'); say(tx('Ajoute l’image à ta story, avec le lien dans le sticker Lien d’Instagram.')); }
    save.disabled = false;
  }).catch(() => { image.remove(); save.remove(); q('.sh-img')!.remove(); say(''); });

  image.addEventListener('click', () => {
    if (!file) return;
    if (b64) { openStory(b64, it.url, () => say(tx('Lien copié. Retourne dans Instagram et colle-le dans le sticker Lien.'))).then(parti, () => { b64 = ''; say(tx('Instagram ne s’est pas ouvert. Réessaie pour passer par le menu de l’iPhone.')); }); return; }
    // Les deux appels partent dans le même geste, sans attendre : sinon iOS bloque le second.
    const copied = navigator.clipboard ? navigator.clipboard.writeText(it.url).then(() => true, () => false) : Promise.resolve(false);
    navigator.share({ files: [file] }).then(() => true, (e: Error) => { if (e.name !== 'AbortError') say(tx('Partage impossible ici.')); return false; })
      .then(async (ok) => { if (!ok) return; parti(); say(await copied ? tx('Lien copié : colle-le avec le sticker Lien d’Instagram.') : tx('Image partagée.')); });
  s.el.querySelectorAll('.sh-nets a').forEach((a) => a.addEventListener('click', parti));
  });
  q('[data-sh="link"]')!.addEventListener('click', () => { void shareLink(it.linkTitle, it.url).then((r) => { if (r === 'shared') { if (!parti()) s.close(); } else if (r !== 'cancel') say(shareNote(r)); }); });
  save.addEventListener('click', () => {
    if (!src || !file) return;
    // Dans l'app, un téléchargement ne mène nulle part : le menu d'iOS propose « Enregistrer l'image ».
    if (isNative()) { navigator.share({ files: [file] }).catch(() => {}); return; }
    const a = document.createElement('a');
    a.href = src;
    a.download = it.file;
    a.click();
    say(tx('Image enregistrée.'));
  });
  dragSheet(s.el, s.close);
  q('[data-sh="link"]')!.focus({ preventScroll: true });
}
