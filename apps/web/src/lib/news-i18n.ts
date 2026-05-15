import type { Lang, News } from '../types';

export function getLocalizedNews(news: News, lang: Lang) {
  const isEnglish = lang === 'en';

  return {
    title: isEnglish ? news.titleEn || news.titleUk : news.titleUk,
    excerpt: isEnglish ? news.excerptEn || news.excerptUk : news.excerptUk,
    content: isEnglish ? news.contentEn || news.contentUk : news.contentUk,
    lang,
  };
}

export function getLocalePath(lang: Lang, path: string) {
  if (lang === 'en') {
    return `/en${path === '/' ? '' : path}`;
  }

  return path;
}

export function getStatusLabel(status: string) {
  switch (status) {
    case 'PUBLISHED':
      return 'Опубліковано';
    case 'DRAFT':
      return 'Чернетка';
    case 'PENDING':
      return 'Нове';
    case 'IN_PROGRESS':
      return 'В обробці';
    case 'PROCESSED':
      return 'Оброблено';
    case 'REJECTED':
      return 'Відхилено';
    default:
      return status;
  }
}
