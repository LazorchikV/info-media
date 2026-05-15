import Link from 'next/link';
import { NewsCard } from '../../components/NewsCard';
import { publicFetch } from '../../lib/api';
import type { News } from '../../types';

async function getNews() {
  try {
    return await publicFetch<News[]>('/news');
  } catch {
    return [];
  }
}

export default async function EnglishHomePage() {
  const news = await getNews();

  return (
    <div className="container page">
      <section className="hero hero-flag">
        <div className="hero-logo-wrap">
          <img src="/images/yevhen-info-media-logo.jpg" alt="Yevhen Info Media" className="hero-logo" />
        </div>
        <span className="pill">Online media outlet</span>
        <h1>Yevhen Info Media</h1>
        <p>
          A bilingual news website with an admin panel, reader news submissions, media articles and publishing tools for
          Telegram, Facebook and Instagram.
        </p>
        <div className="actions-row">
          <Link href="/en/report" className="button">
            Report news
          </Link>
          <Link href="/" className="button secondary">
            Українська версія
          </Link>
        </div>
      </section>

      {news.length > 0 ? (
        <section className="news-grid">
          {news.map((item) => (
            <NewsCard key={item.id} news={item} lang="en" />
          ))}
        </section>
      ) : (
        <div className="card empty-state">There are no published news yet or the API is not running.</div>
      )}
    </div>
  );
}
