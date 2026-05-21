import Link from 'next/link';
import { NewsListWithCategoryFilter } from '../components/NewsListWithCategoryFilter';
import { publicFetch } from '../lib/api';
import { getLocalizedNews } from '../lib/news-i18n';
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
  const featured = news[0];
  const localizedFeatured = featured ? getLocalizedNews(featured, 'uk') : null;

  return (
    <div className="container page">
      <section className="home-hero">
        <div className="hero-copy">
          <div className="hero-logo-row">
            <div className="hero-logo-wrap">
              <img src="/images/yevhen-info-media-logo.jpg" alt="Євген Інфо Медіа" className="hero-logo" />
            </div>
            <span className="hero-line" aria-hidden="true" />
          </div>
          <span className="section-kicker">Онлайн-видання</span>
          <h1>Новини, які важливі для України та громади</h1>
          <p>
            Євген Інфо Медіа — сучасне онлайн-видання з українською та англійською версією, повідомленнями від читачів,
            медіаматеріалами та публікаціями у Telegram, Facebook та Instagram.
          </p>
          <div className="actions-row">
            <Link href="#news" className="button">
              Читати новини
            </Link>
            <Link href="/report" className="button accent">
              Повідомити новину
            </Link>
            <Link href="/en" className="button secondary">
              English version
            </Link>
          </div>
        </div>

        <aside className="hero-feature">
          <div className="hero-feature-visual">
            <img src={featured?.imageUrl || '/images/yevhen-info-media-logo.jpg'} alt="" />
          </div>
          <div className="hero-feature-body">
            <span className="pill">Головна новина</span>
            <h2>{localizedFeatured?.title || 'Ветеранський медіапроєкт запускає нову інформаційну платформу'}</h2>
            <p>{localizedFeatured?.excerpt || 'Матеріали редакції, повідомлення читачів та мультимедійні новини в одному місці.'}</p>
            {featured && (
              <Link className="button secondary" href={`/news/${featured.slug}`}>
                Переглянути →
              </Link>
            )}
          </div>
        </aside>
      </section>

      <div id="news">
        {news.length > 0 ? (
          <NewsListWithCategoryFilter news={news} categories={categories} lang="uk" />
        ) : (
          <div className="card empty-state">Новин поки немає або API не запущений.</div>
        )}
      </div>
    </div>
  );
}
