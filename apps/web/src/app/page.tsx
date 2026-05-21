import Link from 'next/link';
import { AdSlot } from '../components/AdSlot';
import { NewsListWithCategoryFilter } from '../components/NewsListWithCategoryFilter';
import { SocialIconButton } from '../components/SocialIconButton';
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
      <div className="hero-layout">
        <section className="hero">
          <img src="/images/yevhen-info-media-logo.jpg" alt="Євген Інфо Медіа" className="hero-logo" />
          <span className="pill">Українська мова за замовчуванням</span>
          <h1>Євген Інфо Медіа</h1>
          <p>Новинний портал для читачів, редакції та адміністраторів: матеріали, мультимедіа, поширення, SEO та майбутні рекламні блоки.</p>
          <div className="actions-row" style={{ marginTop: 22 }}>
            <Link href="/report" className="button">Повідомити новину</Link>
            <Link href="#latest-news" className="button secondary">Останні новини</Link>
          </div>
        </section>

        <aside className="reader-sidebar">
          <h2>Для читачів</h2>
          <p>Читайте, зберігайте й діліться важливими матеріалами у соцмережах через іконки.</p>
          <div className="actions-row">
            <SocialIconButton kind="facebook" href="https://www.facebook.com/" title="Facebook" />
            <SocialIconButton kind="telegram" href="https://t.me/" title="Telegram" />
            <SocialIconButton kind="instagram" href="https://www.instagram.com/" title="Instagram" />
            <SocialIconButton kind="linkedin" href="https://www.linkedin.com/" title="LinkedIn" />
            <SocialIconButton kind="copy" href="/" title="Copy link" />
          </div>
          <div className="grid" style={{ marginTop: 38 }}>
            <AdSlot title="Боковий банер" settingKey="adSidebarTitle" />
            <AdSlot title="Соц. реклама" />
          </div>
        </aside>
      </div>

      {news.length > 0 ? <NewsListWithCategoryFilter news={news} categories={categories} lang="uk" /> : <div className="card empty-state" style={{ marginTop: 34 }}>Новин поки немає або API не запущений.</div>}
    </div>
  );
}
