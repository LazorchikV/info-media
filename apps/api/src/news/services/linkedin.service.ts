import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { News } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { getPrimaryExcerpt, getPrimaryTitle, getPublicNewsUrl } from './social.utils';

@Injectable()
export class LinkedInService {
  constructor(
    @Inject(ConfigService) private readonly config: ConfigService,
    @Inject(PrismaService) private readonly prisma: PrismaService,
  ) {}

  async postNews(news: News) {
    const [settings] = await this.prisma.$queryRaw<Array<{ autoLinkedInAuthorUrn: string | null; autoLinkedInAccessToken: string | null }>>`
      SELECT "autoLinkedInAuthorUrn", "autoLinkedInAccessToken" FROM "SiteSettings" WHERE "id" = 'default'
    `;
    const author = settings?.autoLinkedInAuthorUrn || this.config.get<string>('LINKEDIN_AUTHOR_URN');
    const accessToken = settings?.autoLinkedInAccessToken || this.config.get<string>('LINKEDIN_ACCESS_TOKEN');

    if (!author || !accessToken) {
      throw new BadRequestException('LinkedIn не налаштований: LINKEDIN_ACCESS_TOKEN порожній або author URN не заданий в БД');
    }

    const siteUrl = this.config.get<string>('FRONTEND_URL') || 'http://localhost:3000';
    const newsUrl = getPublicNewsUrl(siteUrl, news);
    const commentary = [getPrimaryTitle(news), getPrimaryExcerpt(news), newsUrl].filter(Boolean).join('\n\n');

    const response = await fetch('https://api.linkedin.com/rest/posts', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'LinkedIn-Version': this.config.get<string>('LINKEDIN_API_VERSION') || '202511',
        'X-Restli-Protocol-Version': '2.0.0',
      },
      body: JSON.stringify({
        author,
        commentary,
        visibility: 'PUBLIC',
        distribution: {
          feedDistribution: 'MAIN_FEED',
          targetEntities: [],
          thirdPartyDistributionChannels: [],
        },
        lifecycleState: 'PUBLISHED',
        isReshareDisabledByAuthor: false,
      }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new BadRequestException(data.message || 'Не вдалося опублікувати в LinkedIn');
    }

    return { id: response.headers.get('x-restli-id'), ...data };
  }
}
