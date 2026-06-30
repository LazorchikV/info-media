'use client';

import { FormEvent, useEffect, useState } from 'react';
import { apiFetch } from '../../../lib/api';
import { useI18n } from '../../../lib/use-i18n';
import type { NewsReport } from '../../../types';

const initialForm = { title: '', description: '', mediaUrl: '', contactName: '', contactEmail: '', contactPhone: '' };

export default function ProfileReportsPage() {
  const { t } = useI18n();
  const [reports, setReports] = useState<NewsReport[]>([]);
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function load() {
    try {
      setReports(await apiFetch<NewsReport[]>('/reports/me'));
    } catch (err) {
      setError(err instanceof Error ? err.message : t('profile.loadReportsError'));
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
      setMessage(t('report.success'));
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : t('report.error'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container page">
      <h1 className="page-title">{t('profile.reportsTitle')}</h1>
      <p className="lead">{t('profile.reportsLead')}</p>
      <div className="report-layout">
        <form className="form-card" onSubmit={onSubmit}>
          {message && <p className="alert success">{message}</p>}
          {error && <p className="alert error">{error}</p>}
          <label>{t('report.topic')}<input value={form.title} onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} required minLength={3} /></label>
          <label>{t('report.description')}<textarea value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} required minLength={10} rows={7} placeholder={t('report.descriptionPlaceholder')} /></label>
          <label>{t('report.mediaUrl')}<input value={form.mediaUrl} onChange={(event) => setForm((current) => ({ ...current, mediaUrl: event.target.value }))} /></label>
          <div className="grid two">
            <label>{t('common.name')}<input value={form.contactName} onChange={(event) => setForm((current) => ({ ...current, contactName: event.target.value }))} /></label>
            <label>{t('common.email')}<input type="email" value={form.contactEmail} onChange={(event) => setForm((current) => ({ ...current, contactEmail: event.target.value }))} /></label>
          </div>
          <label>{t('common.phone')}<input value={form.contactPhone} onChange={(event) => setForm((current) => ({ ...current, contactPhone: event.target.value }))} /></label>
          <button className="button" disabled={loading} type="submit">{loading ? t('report.submitting') : t('report.submit')}</button>
        </form>

        <aside className="grid">
          <div className="card steps-card">
            <h2>{t('profile.myReports')}</h2>
            {reports.length === 0 ? <p className="lead">{t('profile.noReports')}</p> : reports.map((report) => (
              <article className="admin-card" key={report.id}>
                <strong>{report.title}</strong>
                <p>{t(`status.${report.status}`, report.status)}</p>
                <small>{new Date(report.createdAt).toLocaleDateString('uk-UA')}</small>
              </article>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
