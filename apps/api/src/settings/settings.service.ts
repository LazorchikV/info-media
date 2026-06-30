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
  autoFacebookIntegrationName: string | null;
  autoFacebookAccessToken: string | null;
  autoInstagramBusinessAccountId: string | null;
  autoInstagramIntegrationName: string | null;
  autoInstagramAccessToken: string | null;
  autoTelegramChannelId: string | null;
  autoTelegramBotName: string | null;
  autoTelegramBotToken: string | null;
  autoLinkedInAuthorUrn: string | null;
  autoLinkedInIntegrationName: string | null;
  autoLinkedInAccessToken: string | null;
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
        "autoFacebookIntegrationName",
        "autoFacebookAccessToken",
        "autoInstagramBusinessAccountId",
        "autoInstagramIntegrationName",
        "autoInstagramAccessToken",
        "autoTelegramChannelId",
        "autoTelegramBotName",
        "autoTelegramBotToken",
        "autoLinkedInAuthorUrn",
        "autoLinkedInIntegrationName",
        "autoLinkedInAccessToken"
      FROM "SiteSettings"
      WHERE "id" = ${SETTINGS_ID}
    `;
    const socialResources = await this.prisma.$queryRaw<SocialResourceRow[]>`
      SELECT "id", "type"::text AS "type", "name", "url"
      FROM "SocialResource"
      ORDER BY "name" ASC
    `;

    return {
      ...settings,
      ...this.maskAutopublishTokens(autopublish),
      socialResources,
    };
  }

  async getPublic() {
    const settings = await this.get();
    const {
      autoFacebookPageId,
      autoFacebookIntegrationName,
      autoFacebookAccessTokenMasked,
      autoInstagramBusinessAccountId,
      autoInstagramIntegrationName,
      autoInstagramAccessTokenMasked,
      autoTelegramChannelId,
      autoTelegramBotName,
      autoTelegramBotTokenMasked,
      autoLinkedInAuthorUrn,
      autoLinkedInIntegrationName,
      autoLinkedInAccessTokenMasked,
      ...publicSettings
    } = settings;

    return publicSettings;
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
              ${this.getDefaultResourceName(resource.type)},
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
    if (dto.autoFacebookIntegrationName !== undefined) {
      assignments.push(Prisma.sql`"autoFacebookIntegrationName" = ${this.nullableTrim(dto.autoFacebookIntegrationName)}`);
    }
    this.addTokenAssignment(assignments, '"autoFacebookAccessToken"', dto.autoFacebookAccessToken, dto.deleteAutoFacebookAccessToken);

    if (dto.autoInstagramBusinessAccountId !== undefined) {
      assignments.push(Prisma.sql`"autoInstagramBusinessAccountId" = ${this.nullableTrim(dto.autoInstagramBusinessAccountId)}`);
    }
    if (dto.autoInstagramIntegrationName !== undefined) {
      assignments.push(Prisma.sql`"autoInstagramIntegrationName" = ${this.nullableTrim(dto.autoInstagramIntegrationName)}`);
    }
    this.addTokenAssignment(assignments, '"autoInstagramAccessToken"', dto.autoInstagramAccessToken, dto.deleteAutoInstagramAccessToken);

    if (dto.autoTelegramChannelId !== undefined) {
      assignments.push(Prisma.sql`"autoTelegramChannelId" = ${this.normalizeTelegramChannel(dto.autoTelegramChannelId)}`);
    }
    if (dto.autoTelegramBotName !== undefined) {
      assignments.push(Prisma.sql`"autoTelegramBotName" = ${this.nullableTrim(dto.autoTelegramBotName)}`);
    }
    this.addTokenAssignment(assignments, '"autoTelegramBotToken"', dto.autoTelegramBotToken, dto.deleteAutoTelegramBotToken);

    if (dto.autoLinkedInAuthorUrn !== undefined) {
      assignments.push(Prisma.sql`"autoLinkedInAuthorUrn" = ${this.nullableTrim(dto.autoLinkedInAuthorUrn)}`);
    }
    if (dto.autoLinkedInIntegrationName !== undefined) {
      assignments.push(Prisma.sql`"autoLinkedInIntegrationName" = ${this.nullableTrim(dto.autoLinkedInIntegrationName)}`);
    }
    this.addTokenAssignment(assignments, '"autoLinkedInAccessToken"', dto.autoLinkedInAccessToken, dto.deleteAutoLinkedInAccessToken);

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

  private addTokenAssignment(assignments: Prisma.Sql[], column: string, token?: string, shouldDelete?: boolean) {
    if (shouldDelete) {
      assignments.push(Prisma.sql`${Prisma.raw(column)} = NULL`);
      return;
    }

    const trimmed = token?.trim();

    if (trimmed) {
      assignments.push(Prisma.sql`${Prisma.raw(column)} = ${trimmed}`);
    }
  }

  private maskAutopublishTokens(row?: Record<string, unknown>) {
    return {
      autoFacebookPageId: row?.autoFacebookPageId ?? null,
      autoFacebookIntegrationName: row?.autoFacebookIntegrationName ?? null,
      autoFacebookAccessTokenMasked: this.maskToken(row?.autoFacebookAccessToken),
      autoInstagramBusinessAccountId: row?.autoInstagramBusinessAccountId ?? null,
      autoInstagramIntegrationName: row?.autoInstagramIntegrationName ?? null,
      autoInstagramAccessTokenMasked: this.maskToken(row?.autoInstagramAccessToken),
      autoTelegramChannelId: row?.autoTelegramChannelId ?? null,
      autoTelegramBotName: row?.autoTelegramBotName ?? null,
      autoTelegramBotTokenMasked: this.maskToken(row?.autoTelegramBotToken),
      autoLinkedInAuthorUrn: row?.autoLinkedInAuthorUrn ?? null,
      autoLinkedInIntegrationName: row?.autoLinkedInIntegrationName ?? null,
      autoLinkedInAccessTokenMasked: this.maskToken(row?.autoLinkedInAccessToken),
    };
  }

  private maskToken(value: unknown) {
    if (typeof value !== 'string' || !value) {
      return null;
    }

    if (value.length <= 10) {
      return `${value.slice(0, 2)}...${value.slice(-2)}`;
    }

    return `${value.slice(0, 6)}...${value.slice(-4)}`;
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
