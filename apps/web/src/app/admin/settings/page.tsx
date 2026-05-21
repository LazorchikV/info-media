'use client';

import { FormEvent, useEffect, useState } from 'react';
import { AdminGuard } from '../../../components/AdminGuard';
import { AdminShell } from '../../../components/AdminShell';
import { apiFetch } from '../../../lib/api';
import type { SiteSettings } from '../../../types';

const fallback: SiteSettings = {
  id: 'default',
  editorialName: 'Євген Інфо Медіа',
  contactEmail: '',
  contactPhone: '',
  address: '',
  contacts: '',
  publicOfferText: '',
  adsEnabled: true,
  adSidebarTitle: 'Боковий банер',
  adInFeedTitle: 'In-feed реклама між новинами',
  adArticleTitle: 'In-article рекламний блок',
  paidAdsInfo: '',
  createdAt: '',
  updatedAt: '',
};

export default function AdminSettingsPage() {
  const [form, setForm] = useState<SiteSettings>(fallback);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiFetch<SiteSettings>('/settings').then(setForm).catch((err) => setError(err instanceof Error ? err.message : 'Не вдалося завантажити налаштування'));
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('');
    setError('');
    setSaving(true);
    try {
      setForm(await apiFetch<SiteSettings>('/settings', { method: 'PATCH', body: JSON.stringify(form) }));
      setMessage('Налаштування збережено');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не вдалося зберегти налаштування');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminGuard>
      <div className="container page">
        <AdminShell>
          <h1 className="page-title">Налаштування</h1>
          <p className="lead">Дані редакції, контакти, адреса, публічна оферта та показ платної реклами на сайті.</p>
          <form className="form-card wide-form" onSubmit={onSubmit} style={{ marginTop: 42 }}>
            {message && <p className="alert success">{message}</p>}
            {error && <p className="alert error">{error}</p>}
            <h2>Дані редакції</h2>
            <div className="grid two">
              <label>Назва редакції<input value={form.editorialName} onChange={(event) => setForm((current) => ({ ...current, editorialName: event.target.value }))} /></label>
              <label>Email<input value={form.contactEmail || ''} onChange={(event) => setForm((current) => ({ ...current, contactEmail: event.target.value }))} /></label>
            </div>
            <div className="grid two">
              <label>Телефон<input value={form.contactPhone || ''} onChange={(event) => setForm((current) => ({ ...current, contactPhone: event.target.value }))} /></label>
              <label>Адреса<input value={form.address || ''} onChange={(event) => setForm((current) => ({ ...current, address: event.target.value }))} /></label>
            </div>
            <label>Контакти та інша інформація<textarea rows={5} value={form.contacts || ''} onChange={(event) => setForm((current) => ({ ...current, contacts: event.target.value }))} /></label>

            <h2>Договір Публічної оферти</h2>
            <label>Текст договору<textarea rows={10} value={form.publicOfferText || ''} onChange={(event) => setForm((current) => ({ ...current, publicOfferText: event.target.value }))} /></label>

            <h2>Платна реклама</h2>
            <label className="checkbox-row">
              <input type="checkbox" checked={form.adsEnabled} onChange={(event) => setForm((current) => ({ ...current, adsEnabled: event.target.checked }))} />
              Показувати рекламні місця на сайті
            </label>
            <div className="grid two">
              <label>Боковий рекламний блок<input value={form.adSidebarTitle} onChange={(event) => setForm((current) => ({ ...current, adSidebarTitle: event.target.value }))} /></label>
              <label>Реклама у стрічці<input value={form.adInFeedTitle} onChange={(event) => setForm((current) => ({ ...current, adInFeedTitle: event.target.value }))} /></label>
            </div>
            <label>Реклама в статті<input value={form.adArticleTitle} onChange={(event) => setForm((current) => ({ ...current, adArticleTitle: event.target.value }))} /></label>
            <label>Опис умов платної реклами<textarea rows={5} value={form.paidAdsInfo || ''} onChange={(event) => setForm((current) => ({ ...current, paidAdsInfo: event.target.value }))} /></label>
            <button className="button" type="submit" disabled={saving}>{saving ? 'Збереження...' : 'Зберегти налаштування'}</button>
          </form>
        </AdminShell>
      </div>
    </AdminGuard>
  );
}
