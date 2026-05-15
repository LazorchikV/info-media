import { notFound } from 'next/navigation';
import { MediaBlock } from '../../../../components/MediaBlock';
import { ShareButtons } from '../../../../components/ShareButtons';
import { publicFetch } from '../../../../lib/api';
import { getLocalizedNews } from '../../../../lib/news-i18n';
import type { News } from '../../../../types';

async function getNews(slug: string) {
  try {
    return await publicFetch<News>(`/news/${encodeURIComponent(slug)}`);
  } catch {
    return null;
  }
}

export default async function EnglishNewsDetailsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const news = await getNews(slug);

  if (!news) {
    notFound();
  }

  const localized = getLocalizedNews(news, 'en');

  return (
    <div className="container page article">
      <header className="article-header">
        <div className="meta-row">
          {news.category && <span className="pill">{news.category}</span>}
          <span>{news.publishedAt ? new Date(news.publishedAt).toLocaleString('en-US') : 'No date'}</span>
          {news.author?.name && <span>Author: {news.author.name}</span>}
        </div>
        <h1>{localized.title}</h1>
        {localized.excerpt && <p className="lead">{localized.excerpt}</p>}
        <ShareButtons title={localized.title} slug={news.slug} />
      </header>

      <MediaBlock imageUrl={news.imageUrl} videoUrl={news.videoUrl} />

      <article className="card article-content" dangerouslySetInnerHTML={{ __html: localized.content }} />
    </div>
  );
}
