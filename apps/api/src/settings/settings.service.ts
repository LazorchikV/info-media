import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateSettingsDto } from './dto/update-settings.dto';

const SETTINGS_ID = 'default';

@Injectable()
export class SettingsService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async get() {
    return this.prisma.siteSettings.upsert({
      where: { id: SETTINGS_ID },
      update: {},
      create: { id: SETTINGS_ID },
    });
  }

  async update(dto: UpdateSettingsDto) {
    return this.prisma.siteSettings.upsert({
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
  }

  private nullableTrim(value?: string) {
    const trimmed = value?.trim();
    return trimmed || null;
  }
}
