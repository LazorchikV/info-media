'use client';

import { FormEvent, useState } from 'react';
import { apiFetch } from '../../lib/api';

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
      setMessage('Дякуємо! Повідомлення передано редакції. Його можна буде обробити в адмін-панелі.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не вдалося надіслати повідомлення');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container page">
      <h1 className="page-title">Повідомити новину</h1>
      <p className="lead">Опишіть подію, додайте контакти та, за потреби, посилання на фото або відео.</p>

      <form className="card form-card" onSubmit={onSubmit}>
        {message && <p className="alert success">{message}</p>}
        {error && <p className="alert error">{error}</p>}

        <label>
          Тема
          <input value={form.title} onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} required minLength={3} />
        </label>

        <label>
          Опис події
          <textarea
            value={form.description}
            onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
            required
            minLength={10}
            rows={7}
          />
        </label>

        <label>
          Посилання на фото/відео, якщо є
          <input value={form.mediaUrl} onChange={(event) => setForm((current) => ({ ...current, mediaUrl: event.target.value }))} />
        </label>

        <div className="grid two">
          <label>
            Ім’я
            <input value={form.contactName} onChange={(event) => setForm((current) => ({ ...current, contactName: event.target.value }))} />
          </label>

          <label>
            Email
            <input type="email" value={form.contactEmail} onChange={(event) => setForm((current) => ({ ...current, contactEmail: event.target.value }))} />
          </label>
        </div>

        <label>
          Телефон
          <input value={form.contactPhone} onChange={(event) => setForm((current) => ({ ...current, contactPhone: event.target.value }))} />
        </label>

        <button className="button" disabled={loading} type="submit">
          {loading ? 'Надсилання...' : 'Надіслати'}
        </button>
      </form>
    </div>
  );
}
