'use client';

import { useRouter } from 'next/navigation';
import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react';
import { apiFetch, uploadMedia } from '../lib/api';
import type { News, NewsStatus } from '../types';
import { RichTextEditor } from './RichTextEditor';

type NewsFormState = {
  titleUk: string;
  titleEn: string;
  excerptUk: string;
  excerptEn: string;
  category: string;
  imageUrl: string;
  videoUrl: string;
  contentUk: string;
  contentEn: string;
  status: NewsStatus;
};

const emptyState: NewsFormState = {
  titleUk: '',
  titleEn: '',
  excerptUk: '',
  excerptEn: '',
  category: '',
  imageUrl: '',
  videoUrl: '',
  contentUk: '',
  contentEn: '',
  status: 'DRAFT',
};

export function NewsEditor({ id }: { id?: string }) {
  const router = useRouter();
  const [form, setForm] = useState<NewsFormState>(emptyState);
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<'imageUrl' | 'videoUrl' | null>(null);
  const [error, setError] = useState('');

  const hasMedia = Boolean(form.imageUrl || form.videoUrl);
  const isPublishReady = useMemo(() => form.titleUk.trim().length >= 3 && form.contentUk.trim().length > 0, [form.titleUk, form.contentUk]);

  useEffect(() => {
    if (!id) return;

    apiFetch<News>(`/admin/news/${id}`)
      .then((news) => {
        setForm({
          titleUk: news.titleUk,
          titleEn: news.titleEn || '',
          excerptUk: news.excerptUk || '',
          excerptEn: news.excerptEn || '',
          category: news.category || '',
          imageUrl: news.imageUrl || '',
          videoUrl: news.videoUrl || '',
          contentUk: news.contentUk,
          contentEn: news.contentEn || '',
          status: news.status,
        });
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleMediaUpload(event: ChangeEvent<HTMLInputElement>, field: 'imageUrl' | 'videoUrl') {
    const file = event.target.files?.[0];
    if (!file) return;

    setError('');
    setUploadingField(field);

    try {
      const result = await uploadMedia(file);
      setForm((current) => ({ ...current, [field]: result.url }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не вдалося завантажити файл');
    } finally {
      setUploadingField(null);
      event.target.value = '';
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setSaving(true);

    try {
      const payload = {
        ...form,
        titleEn: form.titleEn || undefined,
        excerptUk: form.excerptUk || undefined,
        excerptEn: form.excerptEn || undefined,
        category: form.category || undefined,
        imageUrl: form.imageUrl || undefined,
        videoUrl: form.videoUrl || undefined,
        contentEn: form.contentEn || undefined,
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
    <form className="wide-form" onSubmit={onSubmit}>
      {error && <p className="alert error">{error}</p>}

      <div className="editor-layout">
        <div className="editor-main">
          <section className="editor-section">
            <span className="section-kicker">Контент новини</span>
            <h2>Українська версія</h2>
            <label>
              Заголовок українською
              <input
                value={form.titleUk}
                onChange={(event) => setForm((current) => ({ ...current, titleUk: event.target.value }))}
                required
                minLength={3}
                placeholder="Введіть заголовок новини українською"
              />
            </label>

            <label>
              Короткий опис українською
              <textarea
                value={form.excerptUk}
                onChange={(event) => setForm((current) => ({ ...current, excerptUk: event.target.value }))}
                rows={3}
                placeholder="Короткий опис для картки новини"
              />
            </label>

            <RichTextEditor
              label="Повний текст новини українською"
              value={form.contentUk}
              onChange={(value) => setForm((current) => ({ ...current, contentUk: value }))}
              placeholder="Додайте основний текст новини..."
            />
          </section>

          <section className="editor-section muted-section">
            <span className="section-kicker">English version</span>
            <h2>English version</h2>
            <label>
              Title in English
              <input
                value={form.titleEn}
                onChange={(event) => setForm((current) => ({ ...current, titleEn: event.target.value }))}
                placeholder="Add English title or leave empty"
              />
            </label>

            <label>
              Short description in English
              <textarea
                value={form.excerptEn}
                onChange={(event) => setForm((current) => ({ ...current, excerptEn: event.target.value }))}
                rows={3}
                placeholder="Short English description"
              />
            </label>

            <RichTextEditor
              label="Article text in English"
              value={form.contentEn}
              onChange={(value) => setForm((current) => ({ ...current, contentEn: value }))}
              placeholder="Add English text or leave empty to use Ukrainian version..."
            />
          </section>
        </div>

        <aside className="editor-side-panel">
          <section className="card editor-side-card">
            <h2>Налаштування</h2>
            <p>Категорія, статус і готовність матеріалу.</p>
            <label>
              Категорія
              <input
                value={form.category}
                onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))}
                placeholder="Наприклад: Ветерани"
              />
            </label>

            <label>
              Статус
              <select value={form.status} onChange={(event) => setForm((current) => ({ ...current, status: event.target.value as NewsStatus }))}>
                <option value="DRAFT">Чернетка</option>
                <option value="PUBLISHED">Опубліковано</option>
              </select>
            </label>

            <div className="integration-list">
              <div className="integration-item">
                <span>Мова</span>
                <strong>{form.titleEn || form.contentEn ? 'UA + EN' : 'UA'}</strong>
              </div>
              <div className="integration-item">
                <span>Медіа</span>
                <strong>{hasMedia ? 'додано' : 'немає'}</strong>
              </div>
              <div className="integration-item">
                <span>Готовність</span>
                <strong>{isPublishReady ? 'OK' : 'потрібен текст'}</strong>
              </div>
            </div>
          </section>

          <section className="card media-upload-card">
            <h2>Медіа</h2>
            <p>Додайте URL або завантажте файл. Підтримуються зображення, MP4/WebM/Ogg та YouTube URL.</p>

            <label>
              URL зображення
              <input value={form.imageUrl} onChange={(event) => setForm((current) => ({ ...current, imageUrl: event.target.value }))} />
              <input type="file" accept="image/*" onChange={(event) => handleMediaUpload(event, 'imageUrl')} />
              {uploadingField === 'imageUrl' && <small>Завантаження зображення...</small>}
            </label>

            <label>
              URL відео / YouTube / MP4
              <input value={form.videoUrl} onChange={(event) => setForm((current) => ({ ...current, videoUrl: event.target.value }))} />
              <input type="file" accept="video/mp4,video/webm,video/ogg" onChange={(event) => handleMediaUpload(event, 'videoUrl')} />
              {uploadingField === 'videoUrl' && <small>Завантаження відео...</small>}
            </label>

            <div className="media-preview">
              {form.imageUrl ? <img src={form.imageUrl} alt="Preview" /> : form.videoUrl ? <span>Відео додано</span> : <span>Preview з’явиться після додавання медіа</span>}
            </div>
          </section>

          <section className="card editor-side-card">
            <h2>Автопостинг</h2>
            <p>Після збереження матеріалу публікація у Telegram, Facebook та Instagram доступна у списку новин.</p>
            <div className="integration-list">
              <div className="integration-item"><span>Telegram канал</span><span className="integration-dot" /></div>
              <div className="integration-item"><span>Facebook сторінка</span><span className="integration-dot" /></div>
              <div className="integration-item"><span>Instagram сторінка</span><span className="integration-dot" /></div>
            </div>
          </section>

          <button className="button" disabled={saving || Boolean(uploadingField)} type="submit">
            {saving ? 'Збереження...' : 'Зберегти новину'}
          </button>
        </aside>
      </div>
    </form>
  );
}
