'use client';

import { useMemo, useState } from 'react';
import { AdSlot } from './AdSlot';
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

  const allCategories = useMemo(() => ['Усі', ...categories], [categories]);
  const filteredNews = selectedCategories.length === 0 ? news : news.filter((item) => item.category && selectedCategories.includes(item.category));

  function toggleCategory(category: string) {
    if (category === 'Усі') {
      setSelectedCategories([]);
      return;
    }
    setSelectedCategories((current) => (current.includes(category) ? current.filter((item) => item !== category) : [...current, category]));
  }

  return (
    <section className="categories-bar" id="latest-news" aria-label={isEnglish ? 'Latest news' : 'Останні новини'}>
      <div className="categories-header">
        <h2>{isEnglish ? 'Latest news' : 'Останні новини'}</h2>
        <p>{isEnglish ? 'Cards support images, video, categories and SEO descriptions.' : 'Картки підтримують зображення, відео, категорії та SEO-опис.'}</p>
      </div>

      {categories.length > 0 && (
        <div className="categories-list">
          {allCategories.map((category) => {
            const isSelected = category === 'Усі' ? selectedCategories.length === 0 : selectedCategories.includes(category);
            return (
              <button aria-pressed={isSelected} className={`category-chip${isSelected ? ' active' : ''}`} key={category} type="button" onClick={() => toggleCategory(category)}>
                {category}
              </button>
            );
          })}
        </div>
      )}

      {filteredNews.length > 0 ? (
        <div className="news-grid">
          {filteredNews.slice(0, 3).map((item) => (
            <NewsCard key={item.id} news={item} lang={lang} />
          ))}
          {filteredNews.length > 3 && <AdSlot title={isEnglish ? 'In-feed ad between news' : 'In-feed реклама між новинами'} className="ad-wide" settingKey="adInFeedTitle" />}
          {filteredNews.slice(3).map((item) => (
            <NewsCard key={item.id} news={item} lang={lang} />
          ))}
        </div>
      ) : (
        <div className="card empty-state">{isEnglish ? 'No news found for the selected categories.' : 'Немає новин у вибраних категоріях.'}</div>
      )}
    </section>
  );
}
