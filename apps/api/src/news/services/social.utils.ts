import { News } from '@prisma/client';

export function getPrimaryTitle(news: News) {
  return news.titleUk || news.titleEn || 'Новина';
}

export function getPrimaryExcerpt(news: News) {
  return news.excerptUk || news.excerptEn || '';
}

export function getPublicNewsUrl(siteUrl: string, news: News) {
  return `${siteUrl.replace(/\/$/, '')}/news/${encodeURIComponent(news.slug)}`;
}
