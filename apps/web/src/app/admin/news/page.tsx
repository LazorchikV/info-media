'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AdminGuard } from '../../../components/AdminGuard';
import { apiFetch } from '../../../lib/api';
import { getStatusLabel } from '../../../lib/news-i18n';
import type { News } from '../../../types';

export default function AdminNewsPage() {
  const [items, setItems] = useState<News[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      const data = await apiFetch<News[]>('/admin/news');
      setItems(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не вдалося завантажити новини');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function action(path: string, success: string) {
    setMessage('');
    setError('');

    try {
      await apiFetch(path, { method: 'POST' });
      setMessage(success);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Дія не виконана');
    }
  }

  async function remove(id: string) {
    if (!window.confirm('Видалити новину?')) return;
    setMessage('');
    setError('');

    try {
      await apiFetch(`/admin/news/${id}`, { method: 'DELETE' });
      setMessage('Новину видалено');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не вдалося видалити новину');
    }
  }

  return (
    <AdminGuard>
      <div className="container page">
        <div className="actions-row page-actions">
          <div>
            <h1 className="page-title">Новини</h1>
            <p className="lead">Створюй матеріали, редагуй дві мовні версії та публікуй у соцмережі.</p>
          </div>
          <Link href="/admin/news/new" className="button">
            Додати новину
          </Link>
        </div>

        {message && <p className="alert success">{message}</p>}
        {error && <p className="alert error">{error}</p>}

        {loading ? (
          <p>Завантаження...</p>
        ) : (
          <div className="card table-card">
            <table>
              <thead>
                <tr>
                  <th>Назва</th>
                  <th>Статус</th>
                  <th>Категорія</th>
                  <th>Медіа</th>
                  <th>Інтеграції</th>
                  <th>Дії</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.titleUk}</strong>
                      {item.titleEn && (
                        <>
                          <br />
                          <small>EN: {item.titleEn}</small>
                        </>
                      )}
                      <br />
                      <small>{item.slug}</small>
                    </td>
                    <td>{getStatusLabel(item.status)}</td>
                    <td>{item.category || '—'}</td>
                    <td>
                      IMG: {item.imageUrl ? 'так' : 'ні'}
                      <br />
                      VID: {item.videoUrl ? 'так' : 'ні'}
                    </td>
                    <td>
                      TG: {item.tgMessageId ? 'так' : 'ні'}
                      <br />
                      FB: {item.fbPostId ? 'так' : 'ні'}
                      <br />
                      IG: {item.instagramMediaId ? 'так' : 'ні'}
                    </td>
                    <td>
                      <div className="actions-row">
                        <Link className="button secondary small" href={`/admin/news/${item.id}/edit`}>
                          Редагувати
                        </Link>
                        <button className="button secondary small" type="button" onClick={() => action(`/admin/news/${item.id}/publish`, 'Новину опубліковано')}>
                          Publish
                        </button>
                        <button className="button secondary small" type="button" onClick={() => action(`/admin/news/${item.id}/post-telegram`, 'Відправлено в Telegram')}>
                          TG
                        </button>
                        <button className="button secondary small" type="button" onClick={() => action(`/admin/news/${item.id}/post-facebook`, 'Відправлено у Facebook')}>
                          FB
                        </button>
                        <button className="button secondary small" type="button" onClick={() => action(`/admin/news/${item.id}/post-instagram`, 'Відправлено в Instagram')}>
                          IG
                        </button>
                        <button className="button danger small" type="button" onClick={() => remove(item.id)}>
                          Видалити
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {items.length === 0 && <div className="empty-state">Новин ще немає.</div>}
          </div>
        )}
      </div>
    </AdminGuard>
  );
}
