import Link from 'next/link';
import { AdSlot } from '../../components/AdSlot';
import { NewsListWithCategoryFilter } from '../../components/NewsListWithCategoryFilter';
import { SocialIconButton } from '../../components/SocialIconButton';
import { publicFetch } from '../../lib/api';
import { createTranslator, getMessages } from '../../lib/i18n';
import { getReaderSocialResources, getSocialIconKind } from '../../lib/social-resources';
import type { Lang, News, NewsCategory, SiteSettings } from '../../types';

async function getNews() {
  try {
    return await publicFetch<News[]>('/news');
  } catch {
    return [];
  }
}

async function getCategories() {
  try {
    return await publicFetch<NewsCategory[]>('/news/categories');
  } catch {
    return [];
  }
}

async function getSettings() {
  try {
    return await publicFetch<SiteSettings>('/settings/public');
  } catch {
    return null;
  }
}

export default async function LocalizedHomePage({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const [news, categories, settings, messages] = await Promise.all([getNews(), getCategories(), getSettings(), getMessages(lang)]);
  const t = createTranslator(messages);
  const prefix = `/${lang}`;
  const socialResources = getReaderSocialResources(settings);

  return (
    <div className="container page">
      <div className="hero-layout">
        <section className="hero">
          <img src="/images/yevhen-info-media-logo.jpg" alt={t('common.brand')} className="hero-logo" />
          <span className="pill">{t('home.pill')}</span>
          <h1>{t('common.brand')}</h1>
          <p>{t('home.description')}</p>
          <div className="actions-row" style={{ marginTop: 22 }}>
            <Link href={`${prefix}/report`} className="button">{t('home.reportButton')}</Link>
            <Link href="#latest-news" className="button secondary">{t('home.latestButton')}</Link>
          </div>
        </section>

        <aside className="reader-sidebar">
          <h2>{t('home.readerTitle')}</h2>
          <p>{t('home.readerText')}</p>
          <div className="actions-row">
            {socialResources.map((resource) => (
              <SocialIconButton key={resource.type} kind={getSocialIconKind(resource.type)} href={resource.url || undefined} title={resource.name} />
            ))}
            <SocialIconButton kind="copy" href={prefix} title={t('common.copyLink')} />
          </div>
          <div className="grid" style={{ marginTop: 38 }}>
            <AdSlot title={t('ads.sidebar')} />
            <AdSlot title={t('ads.social')} />
          </div>
        </aside>
      </div>

      {news.length > 0 ? <NewsListWithCategoryFilter news={news} categories={categories} lang={lang} /> : <div className="card empty-state" style={{ marginTop: 34 }}>{t('home.empty')}</div>}
    </div>
  );
}
