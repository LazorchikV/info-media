import Link from 'next/link';
import { getLocalizedNews, getLocalePath } from '../lib/news-i18n';
import type { Lang, News } from '../types';

function formatDate(value: string | null, lang: Lang) {
  if (!value) return lang === 'en' ? 'Draft' : 'Чернетка';

  return new Date(value).toLocaleDateString(lang === 'en' ? 'en-US' : 'uk-UA');
}

export function NewsCard({ news, lang = 'uk' }: { news: News; lang?: Lang }) {
  const localized = getLocalizedNews(news, lang);

  return (
    <article className="card news-card">
      <Link href={getLocalePath(lang, `/news/${news.slug}`)} className="news-card-visual" aria-label={localized.title}>
        {news.imageUrl ? (
          <img src={news.imageUrl} alt="" className="news-image" />
        ) : (
          <img src="/images/yevhen-info-media-logo.jpg" alt="" className="news-image news-placeholder-logo" />
        )}
        <span className="news-card-mark" aria-hidden="true" />
      </Link>

      <div className="news-card-body">
        <div className="meta-row">
          {news.category && <span className="pill">{news.category}</span>}
          <span>{formatDate(news.publishedAt, lang)}</span>
        </div>
        <h2>{localized.title}</h2>
        {localized.excerpt && <p>{localized.excerpt}</p>}
        <Link href={getLocalePath(lang, `/news/${news.slug}`)} className="button secondary">
          {lang === 'en' ? 'Read →' : 'Читати →'}
        </Link>
      </div>
    </article>
  );
}
