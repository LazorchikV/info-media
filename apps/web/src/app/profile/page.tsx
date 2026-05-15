'use client';

import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import { apiFetch } from '../../lib/api';
import { logout, updateStoredUser } from '../../lib/auth';
import type { User } from '../../types';

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const inviteLink = useMemo(() => {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000');
    return user ? `${siteUrl}/register?ref=${encodeURIComponent(user.id)}` : `${siteUrl}/register`;
  }, [user]);

  useEffect(() => {
    apiFetch<User>('/auth/me')
      .then((me) => {
        setUser(me);
        setName(me.name || '');
        updateStoredUser(me);
      })
      .catch(() => {
        logout();
        router.replace('/login');
      });
  }, [router]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('');
    setError('');

    try {
      const updated = await apiFetch<User>('/users/me', {
        method: 'PATCH',
        body: JSON.stringify({ name }),
      });
      setUser(updated);
      updateStoredUser(updated);
      setMessage('Профіль оновлено');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не вдалося оновити профіль');
    }
  }

  async function copyInviteLink() {
    await navigator.clipboard.writeText(inviteLink);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  if (!user) {
    return <div className="container page">Завантаження...</div>;
  }

  return (
    <div className="container page">
      <h1 className="page-title">Профіль</h1>
      <div className="profile-grid">
        <form className="card form-card" onSubmit={onSubmit}>
          {message && <p className="alert success">{message}</p>}
          {error && <p className="alert error">{error}</p>}

          <label>
            Email
            <input value={user.email} disabled />
          </label>

          <label>
            Роль
            <input value={user.role} disabled />
          </label>

          <label>
            Ім’я
            <input value={name} onChange={(event) => setName(event.target.value)} />
          </label>

          <button className="button" type="submit">
            Зберегти
          </button>
        </form>

        <div className="card form-card invite-card">
          <h2>Запросити користувача</h2>
          <p>
            Скопіюйте посилання та надішліть людині. Після переходу вона зможе зареєструватися на сайті.
          </p>
          <input value={inviteLink} readOnly />
          <button className="button secondary" type="button" onClick={copyInviteLink}>
            {copied ? 'Скопійовано' : 'Скопіювати лінк запрошення'}
          </button>
        </div>
      </div>
    </div>
  );
}
