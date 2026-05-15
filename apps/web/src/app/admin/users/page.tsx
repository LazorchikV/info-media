'use client';

import { FormEvent, useEffect, useState } from 'react';
import { AdminGuard } from '../../../components/AdminGuard';
import { apiFetch } from '../../../lib/api';
import type { Role, User } from '../../../types';

type UserForm = {
  email: string;
  password: string;
  name: string;
  role: Role;
};

const emptyForm: UserForm = {
  email: '',
  password: '',
  name: '',
  role: 'USER',
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [form, setForm] = useState<UserForm>(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    setError('');

    try {
      const data = await apiFetch<User[]>('/admin/users');
      setUsers(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не вдалося завантажити користувачів');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('');
    setError('');
    setSaving(true);

    try {
      await apiFetch('/admin/users', {
        method: 'POST',
        body: JSON.stringify({
          email: form.email,
          password: form.password,
          name: form.name || undefined,
          role: form.role,
        }),
      });
      setForm(emptyForm);
      setMessage('Користувача створено');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не вдалося створити користувача');
    } finally {
      setSaving(false);
    }
  }

  async function changeRole(id: string, role: Role) {
    setMessage('');
    setError('');

    try {
      await apiFetch(`/admin/users/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ role }),
      });
      setMessage('Роль користувача оновлено');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не вдалося оновити роль');
    }
  }

  return (
    <AdminGuard>
      <div className="container page">
        <h1 className="page-title">Користувачі</h1>
        <p className="lead">Адміністратор може створити нового користувача або нового адміністратора.</p>

        {message && <p className="alert success">{message}</p>}
        {error && <p className="alert error">{error}</p>}

        <form className="card form-card" onSubmit={onSubmit}>
          <h2>Додати користувача</h2>
          <div className="grid two">
            <label>
              Email
              <input type="email" value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} required />
            </label>
            <label>
              Пароль
              <input type="password" value={form.password} onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))} required minLength={6} />
            </label>
          </div>
          <div className="grid two">
            <label>
              Ім’я
              <input value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} />
            </label>
            <label>
              Роль
              <select value={form.role} onChange={(event) => setForm((current) => ({ ...current, role: event.target.value as Role }))}>
                <option value="USER">USER</option>
                <option value="ADMIN">ADMIN</option>
              </select>
            </label>
          </div>
          <button className="button" type="submit" disabled={saving}>
            {saving ? 'Створення...' : 'Створити'}
          </button>
        </form>

        {loading ? (
          <p>Завантаження...</p>
        ) : (
          <div className="card table-card users-table">
            <table>
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Ім’я</th>
                  <th>Роль</th>
                  <th>Створено</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>{user.email}</td>
                    <td>{user.name || '—'}</td>
                    <td>
                      <select value={user.role} onChange={(event) => changeRole(user.id, event.target.value as Role)}>
                        <option value="USER">USER</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    </td>
                    <td>{new Date(user.createdAt).toLocaleString('uk-UA')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {users.length === 0 && <div className="empty-state">Користувачів ще немає.</div>}
          </div>
        )}
      </div>
    </AdminGuard>
  );
}
