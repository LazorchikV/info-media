'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { GoogleSignInButton } from '../../components/GoogleSignInButton';
import { apiFetch } from '../../lib/api';
import { saveAuth } from '../../lib/auth';
import type { AuthResponse } from '../../types';

export default function RegisterPage() {
  const router = useRouter();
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
      router.push('/profile');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не вдалося зареєструватися');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container page">
      <h1 className="page-title">Реєстрація</h1>
      <form className="card form-card" onSubmit={onSubmit}>
        {error && <p className="alert error">{error}</p>}

        <label>
          Ім’я
          <input value={name} onChange={(event) => setName(event.target.value)} />
        </label>

        <label>
          Email
          <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </label>

        <label>
          Пароль
          <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={6} />
        </label>

        <button className="button" disabled={loading} type="submit">
          {loading ? 'Створення...' : 'Створити акаунт'}
        </button>

        <div className="auth-divider">або</div>
        <GoogleSignInButton mode="register" onError={setError} />

        <p>
          Вже є акаунт? <Link href="/login">Увійти</Link>
        </p>
      </form>
    </div>
  );
}
