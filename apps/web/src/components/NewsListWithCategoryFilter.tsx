'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { NewsCard } from './NewsCard';
import type { Lang, News, NewsCategory } from '../types';

type Props = {
  news: News[];
  categories: NewsCategory[];
  lang: Lang;
};

export function NewsListWithCategoryFilter({ news, categories, lang }: Props) {
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const isEnglish = lang === 'en';

  const filteredNews = useMemo(() => {
    if (selectedCategories.length === 0) {
      return news;
    }

    return news.filter((item) => item.category && selectedCategories.includes(item.category));
  }, [news, selectedCategories]);

  function toggleCategory(category: string) {
    setSelectedCategories((current) =>
      current.includes(category) ? current.filter((item) => item !== category) : [...current, category],
    );
  }

  return (
    <section className="home-section" aria-label={isEnglish ? 'Latest news' : 'Останні новини'}>
      <div className="section-head">
        <div>
          <h2 className="section-title">{isEnglish ? 'Latest news' : 'Останні новини'}</h2>
          <p className="lead">
            {isEnglish
              ? 'Fresh materials from the newsroom with media and share options.'
              : 'Свіжі матеріали редакції з медіа, категоріями та можливістю поширення.'}
          </p>
        </div>
        <Link className="button secondary small" href={isEnglish ? '/en/report' : '/report'}>
          {isEnglish ? 'Submit a story' : 'Повідомити новину'}
        </Link>
      </div>

      <div className="news-layout">
        <div>
          {filteredNews.length > 0 ? (
            <section className="news-grid">
              {filteredNews.map((item) => (
                <NewsCard key={item.id} news={item} lang={lang} />
              ))}
            </section>
          ) : (
            <div className="card empty-state">
              {isEnglish ? 'No news found for the selected categories.' : 'Немає новин у вибраних категоріях.'}
            </div>
          )}
        </div>

        <aside className="news-sidebar">
          {categories.length > 0 && (
            <div className="card categories-panel" aria-label={isEnglish ? 'Categories' : 'Категорії'}>
              <div className="categories-header">
                <h2>{isEnglish ? 'Categories' : 'Категорії'}</h2>
                {selectedCategories.length > 0 && (
                  <button className="button secondary small" type="button" onClick={() => setSelectedCategories([])}>
                    {isEnglish ? 'Reset' : 'Скинути'}
                  </button>
                )}
              </div>
              <div className="categories-list">
                {categories.map((category) => {
                  const isSelected = selectedCategories.includes(category);

                  return (
                    <button
                      aria-pressed={isSelected}
                      className={`category-chip${isSelected ? ' active' : ''}`}
                      key={category}
                      type="button"
                      onClick={() => toggleCategory(category)}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="card cta-panel">
            <h2>{isEnglish ? 'Have news?' : 'Є новина?'}</h2>
            <p>
              {isEnglish
                ? 'Send text, contacts and a photo or video link to the newsroom. An admin can process it in the panel.'
                : 'Надішліть текст, контакти й посилання на фото або відео. Адміністратор перевірить матеріал у панелі.'}
            </p>
            <Link className="button accent" href={isEnglish ? '/en/report' : '/report'}>
              {isEnglish ? 'Report news' : 'Повідомити новину'}
            </Link>
          </div>
        </aside>
      </div>
    </section>
  );
}
