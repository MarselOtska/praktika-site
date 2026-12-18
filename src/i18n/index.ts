import el from './el';
import en from './en';

export type Dict = typeof el;
export type Locale = 'el' | 'en';

export const locales: Record<Locale, Dict> = { el, en };

export function useDict(locale: string | undefined): Dict {
  return locale === 'en' ? en : el;
}

export const CONTACT = 'hello@praktika.example';

export function mailto(dict: Dict): string {
  return `mailto:${CONTACT}?subject=${encodeURIComponent(dict.mailSubject)}`;
}
