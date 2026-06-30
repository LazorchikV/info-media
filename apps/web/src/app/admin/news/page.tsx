'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AdminGuard } from '../../../components/AdminGuard';
import { AdminShell } from '../../../components/AdminShell';
import { SocialIconButton } from '../../../components/SocialIconButton';
import { apiFetch } from '../../../lib/api';
import { getLocalePrefixFromPathname } from '../../../lib/i18n';
import { useI18n } from '../../../lib/use-i18n';
import type { News } from '../../../types';

export default function AdminNewsPage() {
  const pathname = usePathname() || '/';
  const langPrefix = getLocalePrefixFromPathname(pathname);
  const { t } = useI18n();
  const [items, setItems] = useState<News[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      setItems(await apiFetch<News[]>('/admin/news'));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не вдалося завантажити новини');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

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
        <AdminShell>
          <div className="actions-row page-actions">
            <div>
              <h1 className="page-title">Публікації</h1>
              <p className="lead">Список матеріалів, статуси, SEO, медіа та автопублікація через іконки.</p>
            </div>
            <Link href={`${langPrefix}/admin/news/new`} className="button">Додати новину</Link>
          </div>
          {message && <p className="alert success">{message}</p>}
          {error && <p className="alert error">{error}</p>}
          {loading ? <p>Завантаження...</p> : (
            <div className="table-card">
              <table>
                <thead>
                  <tr>
                    <th>Назва</th>
                    <th>Статус</th>
                    <th>SEO</th>
                    <th>Медіа</th>
                    <th>Соцмережі</th>
                    <th>Дії</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td><strong>{item.titleUk}</strong><br /><small>{item.slug}</small></td>
                      <td><span className={`pill ${item.status === 'PUBLISHED' ? 'success' : ''}`}>{t(`status.${item.status}`, item.status)}</span></td>
                      <td className="status-list">title {item.metaTitleUk || item.titleUk ? '✓' : '—'}<br />meta {item.metaDescriptionUk || item.excerptUk ? '✓' : '—'}<br />slug ✓</td>
                      <td className="status-list">IMG {item.imageUrl ? '✓' : '—'}<br />VID {item.videoUrl ? '✓' : '—'}<br />EMB {item.contentUk.includes('iframe') ? '✓' : '—'}</td>
                      <td>
                        <div className="icon-actions">
                          <SocialIconButton kind="facebook" title="Facebook" size="small" onClick={() => action(`/admin/news/${item.id}/post-facebook`, 'Відправлено у Facebook')} />
                          <SocialIconButton kind="telegram" title="Telegram" size="small" onClick={() => action(`/admin/news/${item.id}/post-telegram`, 'Відправлено в Telegram')} />
                          <SocialIconButton kind="instagram" title="Instagram" size="small" onClick={() => action(`/admin/news/${item.id}/post-instagram`, 'Відправлено в Instagram')} />
                          <SocialIconButton kind="linkedin" title="LinkedIn" size="small" onClick={() => action(`/admin/news/${item.id}/post-linkedin`, 'Відправлено в LinkedIn')} />
                          <SocialIconButton kind="copy" title="Опублікувати" size="small" onClick={() => action(`/admin/news/${item.id}/publish`, 'Новину опубліковано')} />
                        </div>
                      </td>
                      <td>
                        <div className="grid">
                          <Link className="button secondary small" href={`${langPrefix}/admin/news/${item.id}/edit`}>Редагувати</Link>
                          <button className="button danger small" type="button" onClick={() => remove(item.id)}>Видалити</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {items.length === 0 && <div className="empty-state">Новин ще немає.</div>}
            </div>
          )}
        </AdminShell>
      </div>
    </AdminGuard>
  );
}
