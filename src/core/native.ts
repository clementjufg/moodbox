import { Capacitor } from '@capacitor/core';

/** Vrai dans l'app iOS / Android (Capacitor), faux sur le site. */
export const isNative = (): boolean => Capacitor.isNativePlatform();

/** Adresse publique du site : les liens partagés depuis l'app doivent ouvrir le site, pas capacitor://localhost. */
export const WEB_URL = 'https://moodboxing.cjunes.workers.dev/';

/** Barre d'état : texte clair sur les univers sombres, foncé sur les clairs. */
export async function syncStatusBar(): Promise<void> {
  if (!isNative()) return;
  const { StatusBar, Style } = await import('@capacitor/status-bar');
  const dark = getComputedStyle(document.documentElement).colorScheme.includes('dark');
  await StatusBar.setStyle({ style: dark ? Style.Dark : Style.Light }).catch(() => {});
}

/** Petit retour haptique sur les actions principales (app native uniquement). */
export function tap(): void {
  if (!isNative()) return;
  import('@capacitor/haptics').then(({ Haptics, ImpactStyle }) => Haptics.impact({ style: ImpactStyle.Light })).catch(() => {});
}
