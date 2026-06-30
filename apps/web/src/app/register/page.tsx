'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { GoogleSignInButton } from '../../components/GoogleSignInButton';
import { apiFetch } from '../../lib/api';
import { saveAuth } from '../../lib/auth';
import { getLocalePrefixFromPathname } from '../../lib/i18n';
import { useI18n } from '../../lib/use-i18n';
import type { AuthResponse } from '../../types';

export default function RegisterPage() {
  const router = useRouter();
  const pathname = typeof window !== 'undefined' ? window.location.pathname : '/';
  const langPrefix = getLocalePrefixFromPathname(pathname);
  const { t } = useI18n();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const auth = await apiFetch<AuthResponse>('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ email, password, name: name || undefined }),
      });
      saveAuth(auth);
      router.push(`${langPrefix}/profile`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : t('auth.registerError'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container page">
      <h1 className="page-title">{t('auth.registerTitle')}</h1>
      <form className="card form-card" onSubmit={onSubmit}>
        {error && <p className="alert error">{error}</p>}

        <label>
          {t('common.name')}
          <input value={name} onChange={(event) => setName(event.target.value)} />
        </label>

        <label>
          {t('common.email')}
          <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </label>

        <label>
          {t('common.password')}
          <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={6} />
        </label>

        <button className="button" disabled={loading} type="submit">
          {loading ? t('auth.creating') : t('auth.createAccount')}
        </button>

        <div className="auth-divider">{t('common.or')}</div>
        <GoogleSignInButton mode="register" onError={setError} />

        <p>
          {t('auth.hasAccount')} <Link href={`${langPrefix}/login`}>{t('auth.loginTitle')}</Link>
        </p>
      </form>
    </div>
  );
}
