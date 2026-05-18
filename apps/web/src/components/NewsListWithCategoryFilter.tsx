'use client';

import { useMemo, useState } from 'react';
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
    <>
      {categories.length > 0 && (
        <section className="categories-bar" aria-label={isEnglish ? 'Categories' : 'Категорії'}>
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
        </section>
      )}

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
    </>
  );
}
