import Link from 'next/link';
import { AdSlot } from '../../components/AdSlot';
import { NewsListWithCategoryFilter } from '../../components/NewsListWithCategoryFilter';
import { SocialIconButton } from '../../components/SocialIconButton';
import { publicFetch } from '../../lib/api';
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

  return (
    <div className="container page">
      <div className="hero-layout">
        <section className="hero">
          <img src="/images/yevhen-info-media-logo.jpg" alt="Yevhen Info Media" className="hero-logo" />
          <span className="pill">English version</span>
          <h1>Yevhen Info Media</h1>
          <p>A news portal for readers, editors and administrators: articles, multimedia, sharing, SEO and future advertising blocks.</p>
          <div className="actions-row" style={{ marginTop: 22 }}>
            <Link href="/en/report" className="button">Report news</Link>
            <Link href="#latest-news" className="button secondary">Latest news</Link>
          </div>
        </section>

        <aside className="reader-sidebar">
          <h2>For readers</h2>
          <p>Read, save and share important materials through social icons.</p>
          <div className="actions-row">
            <SocialIconButton kind="facebook" href="https://www.facebook.com/" title="Facebook" />
            <SocialIconButton kind="telegram" href="https://t.me/" title="Telegram" />
            <SocialIconButton kind="instagram" href="https://www.instagram.com/" title="Instagram" />
            <SocialIconButton kind="linkedin" href="https://www.linkedin.com/" title="LinkedIn" />
            <SocialIconButton kind="copy" href="/en" title="Copy link" />
          </div>
          <div className="grid" style={{ marginTop: 38 }}>
            <AdSlot title="Sidebar banner" />
            <AdSlot title="Social ad" />
          </div>
        </aside>
      </div>

      {news.length > 0 ? <NewsListWithCategoryFilter news={news} categories={categories} lang="en" /> : <div className="card empty-state" style={{ marginTop: 34 }}>There are no published news yet or the API is not running.</div>}
    </div>
  );
}
