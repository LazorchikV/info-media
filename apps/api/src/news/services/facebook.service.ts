import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { News } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { getPrimaryExcerpt, getPrimaryTitle, getPublicNewsUrl } from './social.utils';

@Injectable()
export class FacebookService {
  constructor(
    @Inject(ConfigService) private readonly config: ConfigService,
    @Inject(PrismaService) private readonly prisma: PrismaService,
  ) {}

  async postNews(news: News) {
    const [settings] = await this.prisma.$queryRaw<Array<{ autoFacebookPageId: string | null; autoFacebookAccessToken: string | null }>>`
      SELECT "autoFacebookPageId", "autoFacebookAccessToken" FROM "SiteSettings" WHERE "id" = 'default'
    `;
    const pageId = settings?.autoFacebookPageId || this.config.get<string>('FACEBOOK_PAGE_ID');
    const accessToken = settings?.autoFacebookAccessToken || this.config.get<string>('FACEBOOK_PAGE_ACCESS_TOKEN');
    const graphVersion = this.config.get<string>('META_GRAPH_VERSION') || 'v25.0';

    if (!pageId || !accessToken) {
      throw new BadRequestException('Facebook не налаштований: FACEBOOK_PAGE_ACCESS_TOKEN порожній або Facebook page ID не заданий в БД');
    }

    const siteUrl = this.config.get<string>('FRONTEND_URL') || 'http://localhost:3000';
    const newsUrl = getPublicNewsUrl(siteUrl, news);
    const endpoint = `https://graph.facebook.com/${graphVersion}/${pageId}/feed`;
    const message = [getPrimaryTitle(news), getPrimaryExcerpt(news)].filter(Boolean).join('\n\n');

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        message,
        link: newsUrl,
        access_token: accessToken,
      }),
    });

    const data = await response.json();

    if (!response.ok || data.error) {
      throw new BadRequestException(data.error?.message || 'Не вдалося опублікувати у Facebook');
    }

    return data;
  }
}
