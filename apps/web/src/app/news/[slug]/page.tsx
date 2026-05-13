import { notFound } from 'next/navigation';
import { ShareButtons } from '../../../components/ShareButtons';
import { publicFetch } from '../../../lib/api';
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

  if (!news) {
    notFound();
  }

  return (
    <div className="container page article">
      <header className="article-header">
        <div className="meta-row">
          {news.category && <span className="pill">{news.category}</span>}
          <span>{news.publishedAt ? new Date(news.publishedAt).toLocaleString('uk-UA') : 'Без дати'}</span>
          {news.author?.name && <span>Автор: {news.author.name}</span>}
        </div>
        <h1>{news.title}</h1>
        {news.excerpt && <p className="lead">{news.excerpt}</p>}
        <ShareButtons title={news.title} slug={news.slug} />
      </header>

      {news.imageUrl && <img src={news.imageUrl} alt="" className="article-image" />}

      <article className="card article-content">
        <p>{news.content}</p>
      </article>
    </div>
  );
}
