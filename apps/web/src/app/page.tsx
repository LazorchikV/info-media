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
      <section className="hero">
        <span className="pill">Онлайн-видання</span>
        <h1>Простий новинний сайт з адмінкою</h1>
        <p>
          MVP для публікації новин, збору повідомлень від читачів, профілю користувача та базових інтеграцій із Telegram/Facebook.
        </p>
        <div className="actions-row">
          <Link href="/report" className="button">
            Повідомити новину
          </Link>
          <Link href="/admin" className="button secondary">
            Адмінка
          </Link>
        </div>
      </section>

      {news.length > 0 ? (
        <section className="news-grid">
          {news.map((item) => (
            <NewsCard key={item.id} news={item} />
          ))}
        </section>
      ) : (
        <div className="card empty-state">Новин поки немає або API не запущений.</div>
      )}
    </div>
  );
}
