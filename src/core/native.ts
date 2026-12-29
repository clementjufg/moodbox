import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core';

/** Vrai dans l'app iOS / Android (Capacitor), faux sur le site. */
export const isNative = (): boolean => Capacitor.isNativePlatform();

/** Adresse publique du site : les liens partagés depuis l'app doivent ouvrir le site, pas capacitor://localhost. */
export const WEB_URL = 'https://moodboxapp.com/';

export const INSTAGRAM_URL = 'https://www.instagram.com/moodboxapp';

// Sans pays dans l'adresse, Apple ouvre toujours la page américaine : on le déduit de la langue du navigateur (site seulement).
const PAYS = ['fr', 'be', 'ch', 'ca', 'us', 'gb', 'es'], [LANGUE, REGION = ''] = (globalThis.navigator?.language || 'fr').toLowerCase().split('-');
const pays = PAYS.includes(REGION) ? REGION : LANGUE === 'en' ? 'us' : LANGUE === 'es' ? 'es' : 'fr';
export const STORE_URL = 'https://apps.apple.com/' + pays + '/app/mood-box-music/id6851273778';

/** Barre d'état : texte clair sur les univers sombres, foncé sur les clairs. */
export async function syncStatusBar(): Promise<void> {
  if (!isNative()) return;
  await setStatusBar(getComputedStyle(document.documentElement).colorScheme.includes('dark'));
}

/** Texte clair (fond sombre) ou foncé, pour un écran qui a ses propres couleurs. */
export async function setStatusBar(dark: boolean): Promise<void> {
  if (!isNative()) return;
  const { StatusBar, Style } = await import('@capacitor/status-bar');
  await StatusBar.setStyle({ style: dark ? Style.Dark : Style.Light }).catch(() => {});
}

/* ---------- Notifications des histoires, programmées sur le téléphone (rien ne passe par un serveur) ---------- */

/** Renvoie le module, pas le plugin : résolue avec un plugin Capacitor, une promesse appellerait son « then » natif et ne finirait jamais. */
const notifs = () => import('@capacitor/local-notifications');

/** Demande l'autorisation au besoin ; vrai si les notifications peuvent s'afficher. */
export async function askNotifs(): Promise<boolean> {
  if (!isNative()) return false;
  const { LocalNotifications: N } = await notifs();
  return (await N.requestPermissions()).display === 'granted';
}

/** Remplace toutes les notifications prévues par cette liste ; faux si l'autorisation manque. */
export async function planNotifs(list: { t: number; id: string; title: string; body: string }[]): Promise<boolean> {
  if (!isNative()) return false;
  const { LocalNotifications: N } = await notifs(), { notifications } = await N.getPending();
  if (notifications.length) await N.cancel({ notifications: notifications.map(({ id }) => ({ id })) });
  if (!list.length) return true;
  if ((await N.checkPermissions()).display !== 'granted') return false;
  await N.schedule({ notifications: list.map((x, i) => ({ id: i + 1, title: x.title, body: x.body, schedule: { at: new Date(x.t), allowWhileIdle: true }, extra: { hj: x.id } })) });
  return true;
}

/** Appelle f avec l'histoire de la notification touchée. Si elle vient de lancer l'app, c'est notre AppDelegate qui la transmet. */
export function onNotif(f: (id: string) => void): void {
  if (!isNative()) return;
  if (hasLink()) widgetLink.addListener('story', (d) => f(d.hj)).catch(() => {});
  notifs().then(({ LocalNotifications: N }) => N.addListener('localNotificationActionPerformed', (a) => { const id = a.notification.extra?.hj; if (typeof id === 'string') f(id); })).catch(() => {});
}

interface WidgetLink {
  addListener(e: 'open', f: (d: { mood: string }) => void): Promise<PluginListenerHandle>;
  addListener(e: 'story', f: (d: { hj: string }) => void): Promise<PluginListenerHandle>;
}
const widgetLink = registerPlugin<WidgetLink>('WidgetLink');
const hasLink = (): boolean => Capacitor.getPlatform() === 'ios' && Capacitor.isPluginAvailable('WidgetLink');

/** Appelle f avec l'id du mood touché dans le widget iPhone (ios/App/MoodWidget). */
export function onWidgetMood(f: (id: string) => void): void {
  if (hasLink()) widgetLink.addListener('open', (d) => f(d.mood)).catch(() => {});
}

interface InstagramStory { available(): Promise<{ value: boolean }>; share(o: { image: string; link: string }): Promise<void>; addListener(e: 'linkCopied', f: () => void): Promise<PluginListenerHandle> }
const instagram = registerPlugin<InstagramStory>('InstagramStory');

/** Vrai si l'app iPhone peut ouvrir directement une story Instagram. */
export const canStory = (): Promise<boolean> =>
  Capacitor.getPlatform() === 'ios' && Capacitor.isPluginAvailable('InstagramStory') ? instagram.available().then((r) => r.value, () => false) : Promise.resolve(false);

/** Ouvre l'éditeur de story avec l'image (PNG en base64). onBack : retour dans l'app, le lien est copié. */
export async function openStory(image: string, link: string, onBack: () => void): Promise<void> {
  const l = await instagram.addListener('linkCopied', () => { void l.remove(); onBack(); });
  await instagram.share({ image, link }).catch((e) => { void l.remove(); throw e; });
}

interface AppLogo { get(): Promise<{ id: string }>; set(o: { id: string }): Promise<void> }
const appLogo = registerPlugin<AppLogo>('AppLogo');
/** Vrai dans l'app iPhone : elle seule peut changer de logo. */
export const hasLogos = (): boolean => Capacitor.getPlatform() === 'ios' && Capacitor.isPluginAvailable('AppLogo');
let logoPose = 'origine';
/** Logo affiché sur l'écran d'accueil de l'iPhone (src/core/vinyles.ts). */
export const logoActuel = (): string => logoPose;
export async function litLogo(): Promise<void> { if (hasLogos()) logoPose = (await appLogo.get()).id; }
/** iOS confirme lui-même le changement par un petit message. */
export async function poseLogo(id: string): Promise<void> { await appLogo.set({ id }); logoPose = id; }

/** Retire l'écran de lancement natif, une fois la page dessinée dessous. */
export async function hideSplash(): Promise<void> {
  if (!isNative()) return;
  const { SplashScreen } = await import('@capacitor/splash-screen');
  await SplashScreen.hide({ fadeOutDuration: 120 }).catch(() => {});
}

/** Petit retour haptique sur les actions principales (app native uniquement). */
export function tap(): void {
  if (!isNative()) return;
  import('@capacitor/haptics').then(({ Haptics, ImpactStyle }) => Haptics.impact({ style: ImpactStyle.Light })).catch(() => {});
}
