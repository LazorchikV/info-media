'use client';

import { useRouter } from 'next/navigation';
import { ReactNode, useEffect, useState } from 'react';
import { apiFetch } from '../lib/api';
import { saveAuth } from '../lib/auth';
import type { User } from '../types';

export function AdminGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [status, setStatus] = useState<'loading' | 'allowed' | 'denied'>('loading');

  useEffect(() => {
    apiFetch<User>('/auth/me')
      .then((user) => {
        if (user.role !== 'ADMIN') {
          setStatus('denied');
          router.replace('/');
          return;
        }

        saveAuth({ token: localStorage.getItem('news_mvp_token') || '', user });
        setStatus('allowed');
      })
      .catch(() => {
        setStatus('denied');
        router.replace('/login');
      });
  }, [router]);

  if (status === 'loading') {
    return <div className="container page"><p>Перевіряємо доступ...</p></div>;
  }

  if (status === 'denied') {
    return null;
  }

  return <>{children}</>;
}
