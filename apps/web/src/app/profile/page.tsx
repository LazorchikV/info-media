'use client';

import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';
import { apiFetch } from '../../lib/api';
import { logout, updateStoredUser } from '../../lib/auth';
import type { User } from '../../types';

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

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

  if (!user) {
    return <div className="container page">Завантаження...</div>;
  }

  return (
    <div className="container page">
      <h1 className="page-title">Профіль</h1>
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
    </div>
  );
}
