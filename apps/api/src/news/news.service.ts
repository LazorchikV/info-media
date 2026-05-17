import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { NewsStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateNewsDto } from './dto/create-news.dto';
import { UpdateNewsDto } from './dto/update-news.dto';
import { FacebookService } from './services/facebook.service';
import { InstagramService } from './services/instagram.service';
import { TelegramService } from './services/telegram.service';

@Injectable()
export class NewsService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(TelegramService) private readonly telegram: TelegramService,
    @Inject(FacebookService) private readonly facebook: FacebookService,
    @Inject(InstagramService) private readonly instagram: InstagramService,
  ) {}

  async listPublished() {
    return this.prisma.news.findMany({
      where: { status: NewsStatus.PUBLISHED },
      orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
      include: {
        author: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }

  async listPublishedCategories() {
    const categories = await this.prisma.news.findMany({
      where: {
        status: NewsStatus.PUBLISHED,
        category: { not: null },
      },
      select: { category: true },
      distinct: ['category'],
      orderBy: { category: 'asc' },
    });

    return categories
      .map((item) => item.category)
      .filter((category): category is string => Boolean(category));
  }

  async findPublishedBySlug(slug: string) {
    const news = await this.prisma.news.findFirst({
      where: { slug, status: NewsStatus.PUBLISHED },
      include: {
        author: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    if (!news) {
      throw new NotFoundException('Новину не знайдено');
    }

    return news;
  }

  async listAdmin() {
    return this.prisma.news.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        author: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }

  async findAdminById(id: string) {
    const news = await this.prisma.news.findUnique({
      where: { id },
      include: {
        author: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    if (!news) {
      throw new NotFoundException('Новину не знайдено');
    }

    return news;
  }

  async create(dto: CreateNewsDto, authorId: string) {
    const slug = await this.createUniqueSlug(dto.titleUk || dto.titleEn || `news-${Date.now()}`);
    const status = dto.status || NewsStatus.DRAFT;

    return this.prisma.news.create({
      data: {
        slug,
        titleUk: dto.titleUk.trim(),
        titleEn: this.nullableTrim(dto.titleEn),
        excerptUk: this.nullableTrim(dto.excerptUk),
        excerptEn: this.nullableTrim(dto.excerptEn),
        contentUk: dto.contentUk.trim(),
        contentEn: this.nullableTrim(dto.contentEn),
        imageUrl: this.nullableTrim(dto.imageUrl),
        videoUrl: this.nullableTrim(dto.videoUrl),
        category: this.nullableTrim(dto.category),
        status,
        publishedAt: status === NewsStatus.PUBLISHED ? new Date() : null,
        authorId,
      },
    });
  }

  async update(id: string, dto: UpdateNewsDto) {
    await this.ensureExists(id);

    const data: Prisma.NewsUpdateInput = {};

    if (dto.titleUk !== undefined) {
      data.titleUk = dto.titleUk.trim();
    }

    if (dto.titleEn !== undefined) {
      data.titleEn = this.nullableTrim(dto.titleEn);
    }

    if (dto.excerptUk !== undefined) {
      data.excerptUk = this.nullableTrim(dto.excerptUk);
    }

    if (dto.excerptEn !== undefined) {
      data.excerptEn = this.nullableTrim(dto.excerptEn);
    }

    if (dto.contentUk !== undefined) {
      data.contentUk = dto.contentUk.trim();
    }

    if (dto.contentEn !== undefined) {
      data.contentEn = this.nullableTrim(dto.contentEn);
    }

    if (dto.imageUrl !== undefined) {
      data.imageUrl = this.nullableTrim(dto.imageUrl);
    }

    if (dto.videoUrl !== undefined) {
      data.videoUrl = this.nullableTrim(dto.videoUrl);
    }

    if (dto.category !== undefined) {
      data.category = this.nullableTrim(dto.category);
    }

    if (dto.status !== undefined) {
      data.status = dto.status;
      data.publishedAt = dto.status === NewsStatus.PUBLISHED ? new Date() : null;
    }

    return this.prisma.news.update({
      where: { id },
      data,
    });
  }

  async publish(id: string) {
    await this.ensureExists(id);

    return this.prisma.news.update({
      where: { id },
      data: {
        status: NewsStatus.PUBLISHED,
        publishedAt: new Date(),
      },
    });
  }

  async remove(id: string) {
    await this.ensureExists(id);
    await this.prisma.news.delete({ where: { id } });

    return { ok: true };
  }

  async postToTelegram(id: string) {
    const news = await this.findAdminById(id);

    if (news.status !== NewsStatus.PUBLISHED) {
      throw new BadRequestException('Спочатку опублікуйте новину');
    }

    const result = await this.telegram.postNews(news);

    await this.prisma.news.update({
      where: { id },
      data: {
        tgMessageId: String(result.message_id ?? result.result?.message_id ?? ''),
      },
    });

    return result;
  }

  async postToFacebook(id: string) {
    const news = await this.findAdminById(id);

    if (news.status !== NewsStatus.PUBLISHED) {
      throw new BadRequestException('Спочатку опублікуйте новину');
    }

    const result = await this.facebook.postNews(news);

    await this.prisma.news.update({
      where: { id },
      data: {
        fbPostId: String(result.id ?? ''),
      },
    });

    return result;
  }

  async postToInstagram(id: string) {
    const news = await this.findAdminById(id);

    if (news.status !== NewsStatus.PUBLISHED) {
      throw new BadRequestException('Спочатку опублікуйте новину');
    }

    const result = await this.instagram.postNews(news);

    await this.prisma.news.update({
      where: { id },
      data: {
        instagramMediaId: String(result.id ?? result.media_id ?? ''),
      },
    });

    return result;
  }

  private async ensureExists(id: string) {
    const exists = await this.prisma.news.findUnique({ where: { id }, select: { id: true } });

    if (!exists) {
      throw new NotFoundException('Новину не знайдено');
    }
  }

  private nullableTrim(value?: string) {
    const trimmed = value?.trim();
    return trimmed || null;
  }

  private async createUniqueSlug(title: string) {
    const base = this.slugify(title) || `news-${Date.now()}`;
    let slug = base;
    let index = 1;

    while (await this.prisma.news.findUnique({ where: { slug }, select: { id: true } })) {
      slug = `${base}-${index}`;
      index += 1;
    }

    return slug;
  }

  private slugify(value: string) {
    const translitMap: Record<string, string> = {
      а: 'a',
      б: 'b',
      в: 'v',
      г: 'h',
      ґ: 'g',
      д: 'd',
      е: 'e',
      є: 'ye',
      ж: 'zh',
      з: 'z',
      и: 'y',
      і: 'i',
      ї: 'yi',
      й: 'y',
      к: 'k',
      л: 'l',
      м: 'm',
      н: 'n',
      о: 'o',
      п: 'p',
      р: 'r',
      с: 's',
      т: 't',
      у: 'u',
      ф: 'f',
      х: 'kh',
      ц: 'ts',
      ч: 'ch',
      ш: 'sh',
      щ: 'shch',
      ь: '',
      ю: 'yu',
      я: 'ya',
    };

    return value
      .toLowerCase()
      .split('')
      .map((char) => translitMap[char] ?? char)
      .join('')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .replace(/-{2,}/g, '-')
      .slice(0, 80);
  }
}
