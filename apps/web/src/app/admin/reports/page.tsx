'use client';

import { useEffect, useState } from 'react';
import { AdminGuard } from '../../../components/AdminGuard';
import { apiFetch } from '../../../lib/api';
import { getStatusLabel } from '../../../lib/news-i18n';
import type { NewsReport, ReportStatus } from '../../../types';

const statuses: ReportStatus[] = ['PENDING', 'IN_PROGRESS', 'PROCESSED', 'REJECTED'];

export default function AdminReportsPage() {
  const [items, setItems] = useState<NewsReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [notes, setNotes] = useState<Record<string, string>>({});

  async function load() {
    setLoading(true);
    setError('');

    try {
      const data = await apiFetch<NewsReport[]>('/admin/reports');
      setItems(data);
      setNotes(Object.fromEntries(data.map((item) => [item.id, item.adminNote || ''])));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не вдалося завантажити повідомлення');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function updateReport(id: string, status?: ReportStatus) {
    setError('');
    setMessage('');

    try {
      await apiFetch(`/admin/reports/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          status,
          adminNote: notes[id] || undefined,
        }),
      });
      setMessage('Статус повідомлення оновлено');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не вдалося оновити повідомлення');
    }
  }

  return (
    <AdminGuard>
      <div className="container page">
        <h1 className="page-title">Повідомлені новини</h1>
        <p className="lead">Заявки, які користувачі залишили через форму “Повідомити новину”.</p>

        {message && <p className="alert success">{message}</p>}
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
                  <th>Статус</th>
                  <th>Нотатка адміна</th>
                  <th>Дата</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.title}</strong>
                      {item.mediaUrl && (
                        <>
                          <br />
                          <a href={item.mediaUrl} target="_blank" rel="noreferrer">
                            Медіа
                          </a>
                        </>
                      )}
                    </td>
                    <td>{item.description}</td>
                    <td>
                      {item.contactName || '—'}
                      <br />
                      {item.contactEmail || '—'}
                      <br />
                      {item.contactPhone || '—'}
                    </td>
                    <td>
                      <select value={item.status} onChange={(event) => updateReport(item.id, event.target.value as ReportStatus)}>
                        {statuses.map((status) => (
                          <option key={status} value={status}>
                            {getStatusLabel(status)}
                          </option>
                        ))}
                      </select>
                      {item.processedAt && <small>Оброблено: {new Date(item.processedAt).toLocaleString('uk-UA')}</small>}
                    </td>
                    <td>
                      <textarea
                        rows={4}
                        value={notes[item.id] || ''}
                        onChange={(event) => setNotes((current) => ({ ...current, [item.id]: event.target.value }))}
                      />
                      <button className="button secondary small" type="button" onClick={() => updateReport(item.id)}>
                        Зберегти нотатку
                      </button>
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
