'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { GoogleSignInButton } from '../../components/GoogleSignInButton';
import { apiFetch } from '../../lib/api';
import { saveAuth } from '../../lib/auth';
import type { AuthResponse } from '../../types';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('admin@example.com');
  const [password, setPassword] = useState('admin12345');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const auth = await apiFetch<AuthResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      saveAuth(auth);
      router.push(auth.user.role === 'ADMIN' ? '/admin' : '/profile');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не вдалося увійти');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container page">
      <h1 className="page-title">Увійти</h1>
      <form className="card form-card" onSubmit={onSubmit}>
        {error && <p className="alert error">{error}</p>}

        <label>
          Email
          <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </label>

        <label>
          Пароль
          <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={6} />
        </label>

        <button className="button" disabled={loading} type="submit">
          {loading ? 'Вхід...' : 'Увійти'}
        </button>

        <div className="auth-divider">або</div>
        <GoogleSignInButton mode="login" onError={setError} />

        <p>
          Немає акаунта? <Link href="/register">Зареєструватися</Link>
        </p>
      </form>
    </div>
  );
}
