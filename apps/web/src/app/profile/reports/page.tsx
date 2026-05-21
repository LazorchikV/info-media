'use client';

import { FormEvent, useEffect, useState } from 'react';
import { apiFetch } from '../../../lib/api';
import { getStatusLabel } from '../../../lib/news-i18n';
import type { NewsReport } from '../../../types';

const initialForm = { title: '', description: '', mediaUrl: '', contactName: '', contactEmail: '', contactPhone: '' };

export default function ProfileReportsPage() {
  const [reports, setReports] = useState<NewsReport[]>([]);
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function load() {
    try {
      setReports(await apiFetch<NewsReport[]>('/reports/me'));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не вдалося завантажити повідомлені новини');
    }
  }

  useEffect(() => { load(); }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('');
    setError('');
    setLoading(true);
    try {
      await apiFetch('/reports/me', {
        method: 'POST',
        body: JSON.stringify({
          title: form.title,
          description: form.description,
          mediaUrl: form.mediaUrl || undefined,
          contactName: form.contactName || undefined,
          contactEmail: form.contactEmail || undefined,
          contactPhone: form.contactPhone || undefined,
        }),
      });
      setForm(initialForm);
      setMessage('Повідомлення передано редакції.');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не вдалося надіслати повідомлення');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container page">
      <h1 className="page-title">Повідомлені новини</h1>
      <p className="lead">Надішліть подію в редакцію та відстежуйте статус обробки у своєму профілі.</p>
      <div className="report-layout">
        <form className="form-card" onSubmit={onSubmit}>
          {message && <p className="alert success">{message}</p>}
          {error && <p className="alert error">{error}</p>}
          <label>Тема<input value={form.title} onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} required minLength={3} /></label>
          <label>Опис події<textarea value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} required minLength={10} rows={7} placeholder="Введіть текст..." /></label>
          <label>Посилання на фото/відео<input value={form.mediaUrl} onChange={(event) => setForm((current) => ({ ...current, mediaUrl: event.target.value }))} /></label>
          <div className="grid two">
            <label>Ім'я<input value={form.contactName} onChange={(event) => setForm((current) => ({ ...current, contactName: event.target.value }))} /></label>
            <label>Email<input type="email" value={form.contactEmail} onChange={(event) => setForm((current) => ({ ...current, contactEmail: event.target.value }))} /></label>
          </div>
          <label>Телефон<input value={form.contactPhone} onChange={(event) => setForm((current) => ({ ...current, contactPhone: event.target.value }))} /></label>
          <button className="button" disabled={loading} type="submit">{loading ? 'Надсилання...' : 'Надіслати в редакцію'}</button>
        </form>

        <aside className="grid">
          <div className="card steps-card">
            <h2>Мої повідомлення</h2>
            {reports.length === 0 ? <p className="lead">Повідомлень ще немає.</p> : reports.map((report) => (
              <article className="admin-card" key={report.id}>
                <strong>{report.title}</strong>
                <p>{getStatusLabel(report.status)}</p>
                <small>{new Date(report.createdAt).toLocaleDateString('uk-UA')}</small>
              </article>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
