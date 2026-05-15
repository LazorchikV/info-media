import Link from 'next/link';
import { NewsCard } from '../components/NewsCard';
import { publicFetch } from '../lib/api';
import type { News } from '../types';

async function getNews() {
  try {
    return await publicFetch<News[]>('/news');
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const news = await getNews();

  return (
    <div className="container page">
      <section className="hero hero-flag">
        <div className="hero-logo-wrap">
          <img src="/images/yevhen-info-media-logo.jpg" alt="Євген Інфо Медіа" className="hero-logo" />
        </div>
        <span className="pill">Онлайн-видання</span>
        <h1>Євген Інфо Медіа</h1>
        <p>
          Новинний сайт з українською та англійською версією, адмін-панеллю, формою “Повідомити новину”,
          медіаматеріалами та публікаціями у Telegram, Facebook та Instagram.
        </p>
        <div className="actions-row">
          <Link href="/report" className="button">
            Повідомити новину
          </Link>
          <Link href="/en" className="button secondary">
            English version
          </Link>
        </div>
      </section>

      {news.length > 0 ? (
        <section className="news-grid">
          {news.map((item) => (
            <NewsCard key={item.id} news={item} lang="uk" />
          ))}
        </section>
      ) : (
        <div className="card empty-state">Новин поки немає або API не запущений.</div>
      )}
    </div>
  );
}
