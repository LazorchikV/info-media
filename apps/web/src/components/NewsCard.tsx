import Link from 'next/link';
import type { News } from '../types';

export function NewsCard({ news }: { news: News }) {
  return (
    <article className="card news-card">
      {news.imageUrl && <img src={news.imageUrl} alt="" className="news-image" />}
      <div className="news-card-body">
        <div className="meta-row">
          {news.category && <span className="pill">{news.category}</span>}
          <span>{news.publishedAt ? new Date(news.publishedAt).toLocaleDateString('uk-UA') : 'Чернетка'}</span>
        </div>
        <h2>{news.title}</h2>
        {news.excerpt && <p>{news.excerpt}</p>}
        <Link href={`/news/${news.slug}`} className="button secondary">
          Читати
        </Link>
      </div>
    </article>
  );
}
