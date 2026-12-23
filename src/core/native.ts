import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core';

/** Vrai dans l'app iOS / Android (Capacitor), faux sur le site. */
export const isNative = (): boolean => Capacitor.isNativePlatform();

/** Adresse publique du site : les liens partagés depuis l'app doivent ouvrir le site, pas capacitor://localhost. */
export const WEB_URL = 'https://moodboxapp.com/';

/** Barre d'état : texte clair sur les univers sombres, foncé sur les clairs. */
export async function syncStatusBar(): Promise<void> {
  if (!isNative()) return;
  const { StatusBar, Style } = await import('@capacitor/status-bar');
  const dark = getComputedStyle(document.documentElement).colorScheme.includes('dark');
  await StatusBar.setStyle({ style: dark ? Style.Dark : Style.Light }).catch(() => {});
}

interface WidgetLink { addListener(e: 'open', f: (d: { mood: string }) => void): Promise<PluginListenerHandle> }

/** Appelle f avec l'id du mood touché dans le widget iPhone (ios/App/MoodWidget). */
export function onWidgetMood(f: (id: string) => void): void {
  if (Capacitor.getPlatform() !== 'ios' || !Capacitor.isPluginAvailable('WidgetLink')) return;
  registerPlugin<WidgetLink>('WidgetLink').addListener('open', (d) => f(d.mood)).catch(() => {});
}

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
