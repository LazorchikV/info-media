'use client';

import { FormEvent, useState } from 'react';
import { apiFetch } from '../../lib/api';
import { useI18n } from '../../lib/use-i18n';

type ReportForm = {
  title: string;
  description: string;
  mediaUrl: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
};

const initialForm: ReportForm = {
  title: '',
  description: '',
  mediaUrl: '',
  contactName: '',
  contactEmail: '',
  contactPhone: '',
};

export default function ReportPage() {
  const { t } = useI18n('uk');
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('');
    setError('');
    setLoading(true);

    try {
      await apiFetch('/reports', {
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
    } catch (err) {
      setError(err instanceof Error ? err.message : t('report.error'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container page">
      <h1 className="page-title">{t('report.title')}</h1>
      <p className="lead">{t('report.lead')}</p>

      <div className="report-layout">
        <form className="form-card" onSubmit={onSubmit}>
          {message && <p className="alert success">{message}</p>}
          {error && <p className="alert error">{error}</p>}
          <label>
            {t('report.topic')}
            <input value={form.title} onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} required minLength={3} />
          </label>
          <label>
            {t('report.description')}
            <textarea value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} required minLength={10} rows={7} placeholder={t('report.descriptionPlaceholder')} />
          </label>
          <label>
            {t('report.mediaUrl')}
            <input value={form.mediaUrl} onChange={(event) => setForm((current) => ({ ...current, mediaUrl: event.target.value }))} />
          </label>
          <div className="grid two">
            <label>
              {t('common.name')}
              <input value={form.contactName} onChange={(event) => setForm((current) => ({ ...current, contactName: event.target.value }))} />
            </label>
            <label>
              {t('common.email')}
              <input type="email" value={form.contactEmail} onChange={(event) => setForm((current) => ({ ...current, contactEmail: event.target.value }))} />
            </label>
          </div>
          <label>
            {t('common.phone')}
            <input value={form.contactPhone} onChange={(event) => setForm((current) => ({ ...current, contactPhone: event.target.value }))} />
          </label>
          <button className="button" disabled={loading} type="submit">
            {loading ? t('report.submitting') : t('report.submit')}
          </button>
        </form>

        <aside className="grid">
          <div className="success-note">{t('report.note')}</div>
          <div className="card steps-card">
            <h2>{t('report.nextTitle')}</h2>
            <div className="step-row"><span>1</span>{t('report.stepNew')}</div>
            <div className="step-row"><span>2</span>{t('report.stepProgress')}</div>
            <div className="step-row"><span>3</span>{t('report.stepDone')}</div>
          </div>
        </aside>
      </div>
    </div>
  );
}
