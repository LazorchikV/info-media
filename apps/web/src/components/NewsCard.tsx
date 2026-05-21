import Link from 'next/link';
import { getLocalizedNews, getLocalePath } from '../lib/news-i18n';
import type { Lang, News } from '../types';

export function NewsCard({ news, lang = 'uk' }: { news: News; lang?: Lang }) {
  const localized = getLocalizedNews(news, lang);
  const date = news.publishedAt ? new Date(news.publishedAt).toLocaleDateString(lang === 'en' ? 'en-US' : 'uk-UA') : lang === 'en' ? 'Draft' : 'Чернетка';

  return (
    <article className={`card news-card ${news.imageUrl || news.videoUrl ? 'has-image' : ''}`}>
      {news.imageUrl ? <img src={news.imageUrl} alt="" className="news-image" /> : news.videoUrl ? <div className="news-image-placeholder">IMAGE / VIDEO</div> : null}
      <div className="news-card-body">
        <div className="meta-row">
          {news.category && <span className="pill">{news.category}</span>}
          <span>{date}</span>
        </div>
        <h2>{localized.title}</h2>
        {localized.excerpt && <p>{localized.excerpt}</p>}
        <Link href={getLocalePath(lang, `/news/${news.slug}`)} className="button secondary small">
          {lang === 'en' ? 'Read' : 'Читати'}
        </Link>
      </div>
    </article>
  );
}
