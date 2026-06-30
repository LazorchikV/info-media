'use client';

import { usePathname, useRouter } from 'next/navigation';
import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react';
import { AdSlot } from './AdSlot';
import { SocialIconButton } from './SocialIconButton';
import { apiFetch, uploadMedia } from '../lib/api';
import { getLangFromPathname, getLocalePrefixFromPathname } from '../lib/i18n';
import type { News, NewsStatus } from '../types';
import { RichTextEditor } from './RichTextEditor';

type NewsFormState = {
  titleUk: string;
  titleEn: string;
  excerptUk: string;
  excerptEn: string;
  slug: string;
  metaTitleUk: string;
  metaTitleEn: string;
  metaDescriptionUk: string;
  metaDescriptionEn: string;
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
  slug: '',
  metaTitleUk: '',
  metaTitleEn: '',
  metaDescriptionUk: '',
  metaDescriptionEn: '',
  category: '',
  imageUrl: '',
  videoUrl: '',
  contentUk: '',
  contentEn: '',
  status: 'DRAFT',
};

export function NewsEditor({ id }: { id?: string }) {
  const router = useRouter();
  const pathname = usePathname() || '/';
  const currentLang = getLangFromPathname(pathname);
  const langPrefix = getLocalePrefixFromPathname(pathname);
  const [form, setForm] = useState<NewsFormState>(emptyState);
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<'imageUrl' | 'videoUrl' | null>(null);
  const [error, setError] = useState('');

  const slugPreview = useMemo(() => form.slug || form.titleUk.toLowerCase().replace(/[^a-zа-яіїєґ0-9]+/gi, '-').replace(/^-+|-+$/g, ''), [form.slug, form.titleUk]);

  useEffect(() => {
    if (!id) return;
    apiFetch<News>(`/admin/news/${id}`)
      .then((news) => {
        setForm({
          titleUk: news.titleUk,
          titleEn: news.titleEn || '',
          excerptUk: news.excerptUk || '',
          excerptEn: news.excerptEn || '',
          slug: news.slug || '',
          metaTitleUk: news.metaTitleUk || '',
          metaTitleEn: news.metaTitleEn || '',
          metaDescriptionUk: news.metaDescriptionUk || '',
          metaDescriptionEn: news.metaDescriptionEn || '',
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

  async function submitWithStatus(status: NewsStatus) {
    setError('');
    setSaving(true);
    try {
      const payload = {
        ...form,
        status,
        slug: form.slug || undefined,
        titleEn: form.titleEn || undefined,
        excerptUk: form.excerptUk || undefined,
        excerptEn: form.excerptEn || undefined,
        metaTitleUk: form.metaTitleUk || undefined,
        metaTitleEn: form.metaTitleEn || undefined,
        metaDescriptionUk: form.metaDescriptionUk || undefined,
        metaDescriptionEn: form.metaDescriptionEn || undefined,
        category: form.category || undefined,
        imageUrl: form.imageUrl || undefined,
        videoUrl: form.videoUrl || undefined,
        contentEn: form.contentEn || undefined,
      };
      if (id) await apiFetch(`/admin/news/${id}`, { method: 'PATCH', body: JSON.stringify(payload) });
      else await apiFetch('/admin/news', { method: 'POST', body: JSON.stringify(payload) });
      router.push(`${langPrefix}/admin/news`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не вдалося зберегти новину');
    } finally {
      setSaving(false);
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await submitWithStatus(form.status);
  }

  if (loading) return <p>Завантаження...</p>;

  return (
    <form className="editor-layout" onSubmit={onSubmit}>
      <div className="editor-main-card">
        {error && <p className="alert error">{error}</p>}
        <section className="editor-section">
          <h2>Основний контент</h2>
          <label>Заголовок<input value={form.titleUk} onChange={(event) => setForm((current) => ({ ...current, titleUk: event.target.value }))} required minLength={3} /></label>
          <label>Короткий опис<textarea value={form.excerptUk} onChange={(event) => setForm((current) => ({ ...current, excerptUk: event.target.value }))} rows={3} placeholder="Введіть текст..." /></label>
          <RichTextEditor label="Текст новини" value={form.contentUk} onChange={(value) => setForm((current) => ({ ...current, contentUk: value }))} placeholder="Текст новини..." />
        </section>

        <section className="editor-section muted-section">
          <h2>English version</h2>
          <label>Title in English<input value={form.titleEn} onChange={(event) => setForm((current) => ({ ...current, titleEn: event.target.value }))} /></label>
          <label>Short description in English<textarea value={form.excerptEn} onChange={(event) => setForm((current) => ({ ...current, excerptEn: event.target.value }))} rows={3} /></label>
          <RichTextEditor label="Article text in English" value={form.contentEn} onChange={(value) => setForm((current) => ({ ...current, contentEn: value }))} placeholder="Add English text or leave empty..." />
        </section>

        <section className="editor-section">
          <div className="grid two">
            <label>Категорія<input value={form.category} onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))} /></label>
            <label>Статус<select value={form.status} onChange={(event) => setForm((current) => ({ ...current, status: event.target.value as NewsStatus }))}><option value="DRAFT">Чернетка</option><option value="PUBLISHED">Опубліковано</option></select></label>
          </div>
          <div className="grid two">
            <label>URL зображення<input value={form.imageUrl} onChange={(event) => setForm((current) => ({ ...current, imageUrl: event.target.value }))} /><input type="file" accept="image/*" onChange={(event) => handleMediaUpload(event, 'imageUrl')} />{uploadingField === 'imageUrl' && <small>Завантаження зображення...</small>}</label>
            <label>URL відео / YouTube / MP4<input value={form.videoUrl} onChange={(event) => setForm((current) => ({ ...current, videoUrl: event.target.value }))} /><input type="file" accept="video/mp4,video/webm,video/ogg" onChange={(event) => handleMediaUpload(event, 'videoUrl')} />{uploadingField === 'videoUrl' && <small>Завантаження відео...</small>}</label>
          </div>
          <div className="actions-row">
            <button className="button secondary" disabled={saving || Boolean(uploadingField)} type="button" onClick={() => submitWithStatus(form.status)}>Зберегти</button>
            <button className="button" disabled={saving || Boolean(uploadingField)} type="button" onClick={() => submitWithStatus('PUBLISHED')}>Опублікувати</button>
          </div>
        </section>
      </div>

      <aside className="editor-side-card">
        <h2>SEO</h2>
        <label>Slug<input value={form.slug} placeholder={slugPreview} onChange={(event) => setForm((current) => ({ ...current, slug: event.target.value }))} /></label>
        <label>Meta title<input value={form.metaTitleUk} onChange={(event) => setForm((current) => ({ ...current, metaTitleUk: event.target.value }))} /></label>
        <label>Meta description<textarea value={form.metaDescriptionUk} onChange={(event) => setForm((current) => ({ ...current, metaDescriptionUk: event.target.value }))} rows={4} placeholder="Введіть текст..." /></label>
        <label>Meta title EN<input value={form.metaTitleEn} onChange={(event) => setForm((current) => ({ ...current, metaTitleEn: event.target.value }))} /></label>
        <label>Meta description EN<textarea value={form.metaDescriptionEn} onChange={(event) => setForm((current) => ({ ...current, metaDescriptionEn: event.target.value }))} rows={4} /></label>
        <h2>Автопублікація</h2>
        <div className="actions-row">
          <SocialIconButton kind="facebook" title="Facebook" />
          <SocialIconButton kind="telegram" title="Telegram" />
          <SocialIconButton kind="instagram" title="Instagram" />
          <SocialIconButton kind="linkedin" title="LinkedIn" />
          <SocialIconButton kind="copy" title="Copy" />
        </div>
        <small>Назви соцмереж не дублюються текстом — використовуються іконки.</small>
        <h2>Рекламні місця</h2>
        <AdSlot title="Після 2-го абзацу" />
      </aside>
    </form>
  );
}
