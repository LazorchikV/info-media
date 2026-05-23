'use client';

import { usePathname, useRouter } from 'next/navigation';
import { ReactNode, useEffect, useState } from 'react';
import { apiFetch } from '../lib/api';
import { saveAuth } from '../lib/auth';
import { getLangFromPathname, getLocalePrefixFromPathname } from '../lib/i18n';
import { useI18n } from '../lib/use-i18n';
import type { User } from '../types';

export function AdminGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname() || '/';
  const currentLang = getLangFromPathname(pathname);
  const langPrefix = getLocalePrefixFromPathname(pathname);
  const { t } = useI18n();
  const [status, setStatus] = useState<'loading' | 'allowed' | 'denied'>('loading');

  useEffect(() => {
    apiFetch<User>('/auth/me')
      .then((user) => {
        if (user.role !== 'ADMIN') {
          setStatus('denied');
          router.replace(langPrefix || '/');
          return;
        }
        saveAuth({ token: localStorage.getItem('news_mvp_token') || '', user });
        setStatus('allowed');
      })
      .catch(() => {
        setStatus('denied');
        router.replace(`${langPrefix}/login`);
      });
  }, [langPrefix, router]);

  if (status === 'loading') return <div className="container page"><p>{t('common.loading')}</p></div>;
  if (status === 'denied') return null;
  return <>{children}</>;
}
