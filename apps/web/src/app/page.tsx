import Link from 'next/link';
import { NewsListWithCategoryFilter } from '../components/NewsListWithCategoryFilter';
import { publicFetch } from '../lib/api';
import type { News, NewsCategory } from '../types';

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

export default async function HomePage() {
  const [news, categories] = await Promise.all([getNews(), getCategories()]);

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
        <NewsListWithCategoryFilter news={news} categories={categories} lang="uk" />
      ) : (
        <div className="card empty-state">Новин поки немає або API не запущений.</div>
      )}
    </div>
  );
}
