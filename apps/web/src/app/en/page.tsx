import Link from 'next/link';
import { NewsListWithCategoryFilter } from '../../components/NewsListWithCategoryFilter';
import { publicFetch } from '../../lib/api';
import { getLocalizedNews } from '../../lib/news-i18n';
import type { News, NewsCategory } from '../../types';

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

export default async function EnglishHomePage() {
  const [news, categories] = await Promise.all([getNews(), getCategories()]);
  const featured = news[0];
  const localizedFeatured = featured ? getLocalizedNews(featured, 'en') : null;

  return (
    <div className="container page">
      <section className="home-hero">
        <div className="hero-copy">
          <div className="hero-logo-row">
            <div className="hero-logo-wrap">
              <img src="/images/yevhen-info-media-logo.jpg" alt="Yevhen Info Media" className="hero-logo" />
            </div>
            <span className="hero-line" aria-hidden="true" />
          </div>
          <span className="section-kicker">Online media outlet</span>
          <h1>News that matters for Ukraine and communities</h1>
          <p>
            Yevhen Info Media is a modern bilingual news website with reader submissions, media articles, newsroom
            management and publishing tools for Telegram, Facebook and Instagram.
          </p>
          <div className="actions-row">
            <Link href="#news" className="button">
              Read news
            </Link>
            <Link href="/en/report" className="button accent">
              Report news
            </Link>
            <Link href="/" className="button secondary">
              Українська версія
            </Link>
          </div>
        </div>

        <aside className="hero-feature">
          <div className="hero-feature-visual">
            <img src={featured?.imageUrl || '/images/yevhen-info-media-logo.jpg'} alt="" />
          </div>
          <div className="hero-feature-body">
            <span className="pill">Top story</span>
            <h2>{localizedFeatured?.title || 'Veteran media project launches a new information platform'}</h2>
            <p>{localizedFeatured?.excerpt || 'Editorial articles, reader reports and multimedia news in one place.'}</p>
            {featured && (
              <Link className="button secondary" href={`/en/news/${featured.slug}`}>
                View story →
              </Link>
            )}
          </div>
        </aside>
      </section>

      <div id="news">
        {news.length > 0 ? (
          <NewsListWithCategoryFilter news={news} categories={categories} lang="en" />
        ) : (
          <div className="card empty-state">There are no published news yet or the API is not running.</div>
        )}
      </div>
    </div>
  );
}
