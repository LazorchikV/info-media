'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import type { Lang } from '../types';
import { createTranslator, getFallbackMessages, getLangFromPathname, getMessages, type Messages } from './i18n';

export function useI18n(forcedLang?: Lang) {
  const pathname = usePathname();
  const lang = forcedLang || getLangFromPathname(pathname);
  const [messages, setMessages] = useState<Messages>(() => getFallbackMessages(lang));

  useEffect(() => {
    let active = true;

    setMessages(getFallbackMessages(lang));
    getMessages(lang).then((nextMessages) => {
      if (active) {
        setMessages(nextMessages);
      }
    });

    return () => {
      active = false;
    };
  }, [lang]);

  const t = useMemo(() => createTranslator(messages), [messages]);

  return { lang, t };
}
