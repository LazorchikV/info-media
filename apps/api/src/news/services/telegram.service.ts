import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { News } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { getPrimaryExcerpt, getPrimaryTitle, getPublicNewsUrl } from './social.utils';

const READ_NEWS_TEXT = '\u0427\u0438\u0442\u0430\u0442\u0438 \u043D\u043E\u0432\u0438\u043D\u0443';
const READ_FULL_TEXT = '\u0427\u0438\u0442\u0430\u0442\u0438 \u043F\u043E\u0432\u043D\u0456\u0441\u0442\u044E';
const WATCH_VIDEO_TEXT = '\u0414\u0438\u0432\u0438\u0442\u0438\u0441\u044F \u0432\u0456\u0434\u0435\u043E';

@Injectable()
export class TelegramService {
  constructor(
    @Inject(ConfigService) private readonly config: ConfigService,
    @Inject(PrismaService) private readonly prisma: PrismaService,
  ) {}

  async postNews(news: News) {
    const [settings] = await this.prisma.$queryRaw<Array<{ autoTelegramChannelId: string | null; autoTelegramBotToken: string | null }>>`
      SELECT "autoTelegramChannelId", "autoTelegramBotToken" FROM "SiteSettings" WHERE "id" = 'default'
    `;
    const token = settings?.autoTelegramBotToken || this.config.get<string>('TELEGRAM_BOT_TOKEN');
    const channelId = settings?.autoTelegramChannelId || this.config.get<string>('TELEGRAM_CHANNEL_ID');

    if (!token || !channelId) {
      throw new BadRequestException(
        'Telegram \u043D\u0435 \u043D\u0430\u043B\u0430\u0448\u0442\u043E\u0432\u0430\u043D\u0438\u0439: TELEGRAM_BOT_TOKEN \u043F\u043E\u0440\u043E\u0436\u043D\u0456\u0439 \u0430\u0431\u043E Telegram channel \u043D\u0435 \u0437\u0430\u0434\u0430\u043D\u0438\u0439 \u0432 \u0411\u0414',
      );
    }

    const siteUrl = this.config.get<string>('FRONTEND_URL') || 'http://localhost:3000';
    const newsUrl = getPublicNewsUrl(siteUrl, news);
    const text = buildTelegramText(news, newsUrl);

    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: channelId,
        text,
        parse_mode: 'HTML',
        disable_web_page_preview: false,
        reply_markup: {
          inline_keyboard: [[{ text: READ_NEWS_TEXT, url: newsUrl }]],
        },
      }),
    });

    const data = await response.json();

    if (!response.ok || !data.ok) {
      throw new BadRequestException(
        data.description ||
          '\u041D\u0435 \u0432\u0434\u0430\u043B\u043E\u0441\u044F \u043E\u043F\u0443\u0431\u043B\u0456\u043A\u0443\u0432\u0430\u0442\u0438 \u0432 Telegram',
      );
    }

    return data.result;
  }
}

function buildTelegramText(news: News, newsUrl: string) {
  const title = escapeTelegramHtml(getPrimaryTitle(news));
  const excerpt = getTelegramExcerpt(news);
  const parts = [`<b>${title}</b>`];

  if (excerpt) {
    parts.push(escapeTelegramHtml(excerpt));
  }

  parts.push(`<a href="${escapeTelegramHtml(newsUrl)}">${READ_FULL_TEXT}</a>`);

  if (news.videoUrl) {
    parts.push(`<a href="${escapeTelegramHtml(news.videoUrl)}">${WATCH_VIDEO_TEXT}</a>`);
  }

  return parts.join('\n\n');
}

function getTelegramExcerpt(news: News) {
  const excerpt = getPrimaryExcerpt(news);

  if (excerpt) {
    return truncateTelegramText(excerpt, 500);
  }

  return truncateTelegramText(stripHtml(news.contentUk || news.contentEn || ''), 500);
}

function stripHtml(value: string) {
  return value
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&laquo;/g, '"')
    .replace(/&raquo;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

function truncateTelegramText(value: string, maxLength: number) {
  const normalized = value.replace(/\s+/g, ' ').trim();

  if (normalized.length <= maxLength) {
    return normalized;
  }

  return `${normalized.slice(0, maxLength).trimEnd()}...`;
}

function escapeTelegramHtml(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
