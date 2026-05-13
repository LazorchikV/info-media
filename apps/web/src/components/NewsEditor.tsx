'use client';

import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';
import { apiFetch } from '../lib/api';
import type { News, NewsStatus } from '../types';

type NewsFormState = {
  title: string;
  excerpt: string;
  category: string;
  imageUrl: string;
  content: string;
  status: NewsStatus;
};

const emptyState: NewsFormState = {
  title: '',
  excerpt: '',
  category: '',
  imageUrl: '',
  content: '',
  status: 'DRAFT',
};

export function NewsEditor({ id }: { id?: string }) {
  const router = useRouter();
  const [form, setForm] = useState<NewsFormState>(emptyState);
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;

    apiFetch<News>(`/admin/news/${id}`)
      .then((news) => {
        setForm({
          title: news.title,
          excerpt: news.excerpt || '',
          category: news.category || '',
          imageUrl: news.imageUrl || '',
          content: news.content,
          status: news.status,
        });
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setSaving(true);

    try {
      const payload = {
        ...form,
        excerpt: form.excerpt || undefined,
        category: form.category || undefined,
        imageUrl: form.imageUrl || undefined,
      };

      if (id) {
        await apiFetch(`/admin/news/${id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch('/admin/news', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }

      router.push('/admin/news');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не вдалося зберегти новину');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p>Завантаження...</p>;
  }

  return (
    <form className="card form-card" onSubmit={onSubmit}>
      {error && <p className="alert error">{error}</p>}

      <label>
        Заголовок
        <input
          value={form.title}
          onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
          required
          minLength={3}
        />
      </label>

      <label>
        Короткий опис
        <textarea
          value={form.excerpt}
          onChange={(event) => setForm((current) => ({ ...current, excerpt: event.target.value }))}
          rows={3}
        />
      </label>

      <div className="grid two">
        <label>
          Категорія
          <input value={form.category} onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))} />
        </label>

        <label>
          Статус
          <select value={form.status} onChange={(event) => setForm((current) => ({ ...current, status: event.target.value as NewsStatus }))}>
            <option value="DRAFT">Чернетка</option>
            <option value="PUBLISHED">Опубліковано</option>
          </select>
        </label>
      </div>

      <label>
        URL зображення
        <input value={form.imageUrl} onChange={(event) => setForm((current) => ({ ...current, imageUrl: event.target.value }))} />
      </label>

      <label>
        Текст новини
        <textarea
          value={form.content}
          onChange={(event) => setForm((current) => ({ ...current, content: event.target.value }))}
          rows={12}
          required
          minLength={10}
        />
      </label>

      <button className="button" disabled={saving} type="submit">
        {saving ? 'Збереження...' : 'Зберегти'}
      </button>
    </form>
  );
}
