import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { NewsStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateNewsDto } from './dto/create-news.dto';
import { UpdateNewsDto } from './dto/update-news.dto';
import { FacebookService } from './services/facebook.service';
import { TelegramService } from './services/telegram.service';

@Injectable()
export class NewsService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(TelegramService) private readonly telegram: TelegramService,
    @Inject(FacebookService) private readonly facebook: FacebookService,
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
    const slug = await this.createUniqueSlug(dto.title);
    const status = dto.status || NewsStatus.DRAFT;

    return this.prisma.news.create({
      data: {
        slug,
        title: dto.title.trim(),
        excerpt: dto.excerpt?.trim() || null,
        content: dto.content.trim(),
        imageUrl: dto.imageUrl?.trim() || null,
        category: dto.category?.trim() || null,
        status,
        publishedAt: status === NewsStatus.PUBLISHED ? new Date() : null,
        authorId,
      },
    });
  }

  async update(id: string, dto: UpdateNewsDto) {
    await this.ensureExists(id);

    const data: Prisma.NewsUpdateInput = {};

    if (dto.title !== undefined) {
      data.title = dto.title.trim();
    }

    if (dto.excerpt !== undefined) {
      data.excerpt = dto.excerpt.trim() || null;
    }

    if (dto.content !== undefined) {
      data.content = dto.content.trim();
    }

    if (dto.imageUrl !== undefined) {
      data.imageUrl = dto.imageUrl.trim() || null;
    }

    if (dto.category !== undefined) {
      data.category = dto.category.trim() || null;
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

  private async ensureExists(id: string) {
    const exists = await this.prisma.news.findUnique({ where: { id }, select: { id: true } });

    if (!exists) {
      throw new NotFoundException('Новину не знайдено');
    }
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
