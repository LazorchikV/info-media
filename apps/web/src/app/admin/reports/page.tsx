'use client';

import { useEffect, useState } from 'react';
import { AdminGuard } from '../../../components/AdminGuard';
import { apiFetch } from '../../../lib/api';
import type { NewsReport } from '../../../types';

export default function AdminReportsPage() {
  const [items, setItems] = useState<NewsReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch<NewsReport[]>('/admin/reports')
      .then(setItems)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminGuard>
      <div className="container page">
        <h1 className="page-title">Повідомлені новини</h1>
        <p className="lead">Заявки, які користувачі залишили через форму “Повідомити новину”.</p>

        {error && <p className="alert error">{error}</p>}

        {loading ? (
          <p>Завантаження...</p>
        ) : (
          <div className="card table-card">
            <table>
              <thead>
                <tr>
                  <th>Тема</th>
                  <th>Опис</th>
                  <th>Контакти</th>
                  <th>Дата</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.title}</strong>
                      <br />
                      <small>{item.status}</small>
                    </td>
                    <td>{item.description}</td>
                    <td>
                      {item.contactName || '—'}
                      <br />
                      {item.contactEmail || '—'}
                      <br />
                      {item.contactPhone || '—'}
                    </td>
                    <td>{new Date(item.createdAt).toLocaleString('uk-UA')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {items.length === 0 && <div className="empty-state">Повідомлень ще немає.</div>}
          </div>
        )}
      </div>
    </AdminGuard>
  );
}
