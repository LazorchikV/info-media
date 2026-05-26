import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { News } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { getPrimaryExcerpt, getPrimaryTitle, getPublicNewsUrl } from './social.utils';

@Injectable()
export class InstagramService {
  constructor(
    @Inject(ConfigService) private readonly config: ConfigService,
    @Inject(PrismaService) private readonly prisma: PrismaService,
  ) {}

  async postNews(news: News) {
    const [settings] = await this.prisma.$queryRaw<Array<{ autoInstagramBusinessAccountId: string | null; autoInstagramAccessToken: string | null }>>`
      SELECT "autoInstagramBusinessAccountId", "autoInstagramAccessToken" FROM "SiteSettings" WHERE "id" = 'default'
    `;
    const accountId = settings?.autoInstagramBusinessAccountId || this.config.get<string>('INSTAGRAM_BUSINESS_ACCOUNT_ID');
    const accessToken = settings?.autoInstagramAccessToken || this.config.get<string>('INSTAGRAM_ACCESS_TOKEN') || this.config.get<string>('FACEBOOK_PAGE_ACCESS_TOKEN');
    const graphVersion = this.config.get<string>('META_GRAPH_VERSION') || 'v25.0';

    if (!accountId || !accessToken) {
      throw new BadRequestException('Instagram не налаштований: token порожній або Instagram business account ID не заданий в БД');
    }

    const mediaUrl = news.imageUrl || news.videoUrl;

    if (!mediaUrl) {
      throw new BadRequestException('Для Instagram потрібне зображення або відео з публічним URL');
    }

    if (!/^https?:\/\//i.test(mediaUrl)) {
      throw new BadRequestException('Instagram приймає лише публічний URL медіафайлу');
    }

    const siteUrl = this.config.get<string>('FRONTEND_URL') || 'http://localhost:3000';
    const newsUrl = getPublicNewsUrl(siteUrl, news);
    const caption = [getPrimaryTitle(news), getPrimaryExcerpt(news), newsUrl]
      .filter(Boolean)
      .join('\n\n')
      .slice(0, 2200);

    const createBody = new URLSearchParams({
      access_token: accessToken,
      caption,
    });

    if (news.videoUrl) {
      createBody.set('media_type', 'REELS');
      createBody.set('video_url', news.videoUrl);
    } else {
      createBody.set('image_url', mediaUrl);
    }

    const createResponse = await fetch(`https://graph.facebook.com/${graphVersion}/${accountId}/media`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: createBody,
    });
    const createData = await createResponse.json();

    if (!createResponse.ok || createData.error || !createData.id) {
      throw new BadRequestException(createData.error?.message || 'Не вдалося створити Instagram media container');
    }

    const publishResponse = await fetch(`https://graph.facebook.com/${graphVersion}/${accountId}/media_publish`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        creation_id: createData.id,
        access_token: accessToken,
      }),
    });
    const publishData = await publishResponse.json();

    if (!publishResponse.ok || publishData.error) {
      throw new BadRequestException(publishData.error?.message || 'Не вдалося опублікувати в Instagram');
    }

    return publishData;
  }
}
