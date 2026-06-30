import type { Lang } from '../types';
import enMessages from '../locales/en.json';
import ukMessages from '../locales/uk.json';

export type Messages = Record<string, unknown>;

const DEFAULT_LANG: Lang = 'uk';
const RESERVED_SEGMENTS = new Set(['admin', 'login', 'news', 'profile', 'public-offer', 'register', 'report']);
const fallbackMessages: Record<string, Messages> = {
  en: enMessages,
  uk: ukMessages,
};

export function getLangFromPathname(pathname: string | null | undefined): Lang {
  const segment = pathname?.split('/').filter(Boolean)[0];

  if (segment && !RESERVED_SEGMENTS.has(segment)) {
    return segment;
  }

  return DEFAULT_LANG;
}

export function getLocalePrefixFromPathname(pathname: string | null | undefined) {
  const segment = pathname?.split('/').filter(Boolean)[0];

  if (segment && !RESERVED_SEGMENTS.has(segment)) {
    return `/${segment}`;
  }

  return '';
}

export async function getMessages(lang: Lang): Promise<Messages> {
  try {
    const messages = await import(`../locales/${lang}.json`);
    return messages.default;
  } catch {
    const messages = await import(`../locales/${DEFAULT_LANG}.json`);
    return messages.default;
  }
}

export function getFallbackMessages(lang: Lang): Messages {
  return fallbackMessages[lang] || fallbackMessages[DEFAULT_LANG];
}

export function createTranslator(messages: Messages) {
  return function t(key: string, fallback = key) {
    const value = key.split('.').reduce<unknown>((current, part) => {
      if (current && typeof current === 'object' && part in current) {
        return (current as Record<string, unknown>)[part];
      }

      return undefined;
    }, messages);

    return typeof value === 'string' ? value : fallback;
  };
}
