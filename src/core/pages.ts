import { lang, type Lang } from './i18n';
import { WEB_URL } from './native';

/** Pages d'aide et de confidentialité du site, une par langue. « ?fr » garde le français même si le navigateur est dans une autre langue. */
const PAGES: Record<'aide' | 'confidentialite', Record<Lang, string>> = {
  aide: { fr: 'support?fr', en: 'en/support', es: 'es/ayuda' },
  confidentialite: { fr: 'confidentialite?fr', en: 'en/privacy', es: 'es/privacidad' },
};
export const pageUrl = (p: keyof typeof PAGES): string => WEB_URL + PAGES[p][lang];
