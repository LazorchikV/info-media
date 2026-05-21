import { notFound } from 'next/navigation';
import { AdSlot } from '../../../components/AdSlot';
import { MediaBlock } from '../../../components/MediaBlock';
import { ShareButtons } from '../../../components/ShareButtons';
import { publicFetch } from '../../../lib/api';
import { getLocalizedNews } from '../../../lib/news-i18n';
import type { News } from '../../../types';

async function getNews(slug: string) {
  try {
    return await publicFetch<News>(`/news/${encodeURIComponent(slug)}`);
  } catch {
    return null;
  }
}

export default async function NewsDetailsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const news = await getNews(slug);
  if (!news) notFound();

  const localized = getLocalizedNews(news, 'uk');

  return (
    <div className="container page article-layout">
      <article className="article-main">
        <header className="article-header">
          <div className="meta-row">
            {news.category && <span>{news.category}</span>}
            <span>{news.publishedAt ? new Date(news.publishedAt).toLocaleDateString('uk-UA') : 'Без дати'}</span>
            {news.author?.name && <span>Автор: {news.author.name}</span>}
          </div>
          <h1>{localized.title}</h1>
          {localized.excerpt && <p className="lead">{localized.excerpt}</p>}
          <ShareButtons title={localized.title} slug={news.slug} />
        </header>

        <MediaBlock imageUrl={news.imageUrl} videoUrl={news.videoUrl} />
        <section className="card article-content" dangerouslySetInnerHTML={{ __html: localized.content }} />
        <AdSlot title="In-article рекламний блок" settingKey="adArticleTitle" />
      </article>

      <aside className="grid">
        <AdSlot title="Article sidebar ad" settingKey="adSidebarTitle" />
        <AdSlot title="Social banner" />
      </aside>
    </div>
  );
}
