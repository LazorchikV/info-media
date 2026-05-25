import { randomUUID } from 'crypto';
import { Inject, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateSettingsDto } from './dto/update-settings.dto';

const SETTINGS_ID = 'default';

type SocialResourceRow = {
  id: string;
  type: 'FACEBOOK' | 'INSTAGRAM' | 'TELEGRAM' | 'LINKEDIN';
  name: string;
  url: string | null;
};

type AutopublishSettingsRow = {
  autoFacebookPageId: string | null;
  autoInstagramBusinessAccountId: string | null;
  autoTelegramChannelId: string | null;
  autoLinkedInAuthorUrn: string | null;
};

@Injectable()
export class SettingsService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async get() {
    const settings = await this.prisma.siteSettings.upsert({
      where: { id: SETTINGS_ID },
      update: {},
      create: { id: SETTINGS_ID },
    });
    const [autopublish] = await this.prisma.$queryRaw<AutopublishSettingsRow[]>`
      SELECT
        "autoFacebookPageId",
        "autoInstagramBusinessAccountId",
        "autoTelegramChannelId",
        "autoLinkedInAuthorUrn"
      FROM "SiteSettings"
      WHERE "id" = ${SETTINGS_ID}
    `;
    const socialResources = await this.prisma.$queryRaw<SocialResourceRow[]>`
      SELECT "id", "type"::text AS "type", "name", "url"
      FROM "SocialResource"
      ORDER BY "name" ASC
    `;

    return { ...settings, ...autopublish, socialResources };
  }

  async update(dto: UpdateSettingsDto) {
    await this.prisma.siteSettings.upsert({
      where: { id: SETTINGS_ID },
      update: {
        ...(dto.editorialName !== undefined ? { editorialName: dto.editorialName.trim() || 'Євген Інфо Медіа' } : {}),
        ...(dto.contactEmail !== undefined ? { contactEmail: this.nullableTrim(dto.contactEmail) } : {}),
        ...(dto.contactPhone !== undefined ? { contactPhone: this.nullableTrim(dto.contactPhone) } : {}),
        ...(dto.address !== undefined ? { address: this.nullableTrim(dto.address) } : {}),
        ...(dto.contacts !== undefined ? { contacts: this.nullableTrim(dto.contacts) } : {}),
        ...(dto.publicOfferText !== undefined ? { publicOfferText: this.nullableTrim(dto.publicOfferText) } : {}),
        ...(dto.adsEnabled !== undefined ? { adsEnabled: dto.adsEnabled } : {}),
        ...(dto.adSidebarTitle !== undefined ? { adSidebarTitle: dto.adSidebarTitle.trim() || 'Боковий банер' } : {}),
        ...(dto.adInFeedTitle !== undefined ? { adInFeedTitle: dto.adInFeedTitle.trim() || 'In-feed реклама між новинами' } : {}),
        ...(dto.adArticleTitle !== undefined ? { adArticleTitle: dto.adArticleTitle.trim() || 'In-article рекламний блок' } : {}),
        ...(dto.paidAdsInfo !== undefined ? { paidAdsInfo: this.nullableTrim(dto.paidAdsInfo) } : {}),
      },
      create: {
        id: SETTINGS_ID,
        editorialName: dto.editorialName?.trim() || 'Євген Інфо Медіа',
        contactEmail: this.nullableTrim(dto.contactEmail),
        contactPhone: this.nullableTrim(dto.contactPhone),
        address: this.nullableTrim(dto.address),
        contacts: this.nullableTrim(dto.contacts),
        publicOfferText: this.nullableTrim(dto.publicOfferText),
        adsEnabled: dto.adsEnabled ?? true,
        adSidebarTitle: dto.adSidebarTitle?.trim() || 'Боковий банер',
        adInFeedTitle: dto.adInFeedTitle?.trim() || 'In-feed реклама між новинами',
        adArticleTitle: dto.adArticleTitle?.trim() || 'In-article рекламний блок',
        paidAdsInfo: this.nullableTrim(dto.paidAdsInfo),
      },
    });

    await this.updateAutopublishSettings(dto);

    if (dto.socialResources) {
      await Promise.all(
        dto.socialResources.map((resource) =>
          this.prisma.$executeRaw`
            INSERT INTO "SocialResource" ("id", "type", "name", "url", "updatedAt")
            VALUES (
              ${randomUUID()},
              ${resource.type}::"SocialResourceType",
              ${resource.name.trim() || this.getDefaultResourceName(resource.type)},
              ${this.nullableTrim(resource.url)},
              NOW()
            )
            ON CONFLICT ("type") DO UPDATE SET
              "name" = EXCLUDED."name",
              "url" = EXCLUDED."url",
              "updatedAt" = NOW()
          `,
        ),
      );
    }

    return this.get();
  }

  private async updateAutopublishSettings(dto: UpdateSettingsDto) {
    const assignments: Prisma.Sql[] = [];

    if (dto.autoFacebookPageId !== undefined) {
      assignments.push(Prisma.sql`"autoFacebookPageId" = ${this.nullableTrim(dto.autoFacebookPageId)}`);
    }
    if (dto.autoInstagramBusinessAccountId !== undefined) {
      assignments.push(Prisma.sql`"autoInstagramBusinessAccountId" = ${this.nullableTrim(dto.autoInstagramBusinessAccountId)}`);
    }
    if (dto.autoTelegramChannelId !== undefined) {
      assignments.push(Prisma.sql`"autoTelegramChannelId" = ${this.normalizeTelegramChannel(dto.autoTelegramChannelId)}`);
    }
    if (dto.autoLinkedInAuthorUrn !== undefined) {
      assignments.push(Prisma.sql`"autoLinkedInAuthorUrn" = ${this.nullableTrim(dto.autoLinkedInAuthorUrn)}`);
    }

    if (!assignments.length) {
      return;
    }

    await this.prisma.$executeRaw`
      UPDATE "SiteSettings"
      SET ${Prisma.join(assignments)}, "updatedAt" = NOW()
      WHERE "id" = ${SETTINGS_ID}
    `;
  }

  private nullableTrim(value?: string | null) {
    const trimmed = value?.trim();
    return trimmed || null;
  }

  private normalizeTelegramChannel(value?: string) {
    const trimmed = value?.trim();

    if (!trimmed) {
      return null;
    }

    const match = trimmed.match(/(?:https?:\/\/)?(?:t\.me|telegram\.me)\/([^/?#]+)/i);
    return match ? `@${match[1].replace(/^@/, '')}` : trimmed;
  }

  private getDefaultResourceName(type: string) {
    const names: Record<string, string> = {
      FACEBOOK: 'Facebook',
      INSTAGRAM: 'Instagram',
      TELEGRAM: 'Telegram channel',
      LINKEDIN: 'LinkedIn',
    };

    return names[type] || type;
  }
}
