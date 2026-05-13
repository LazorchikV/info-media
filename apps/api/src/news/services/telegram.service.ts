import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { News } from '@prisma/client';

@Injectable()
export class TelegramService {
  constructor(@Inject(ConfigService) private readonly config: ConfigService) {}

  async postNews(news: News) {
    const token = this.config.get<string>('TELEGRAM_BOT_TOKEN');
    const channelId = this.config.get<string>('TELEGRAM_CHANNEL_ID');

    if (!token || !channelId) {
      throw new BadRequestException('Telegram не налаштований: TELEGRAM_BOT_TOKEN або TELEGRAM_CHANNEL_ID порожні');
    }

    const siteUrl = this.config.get<string>('FRONTEND_URL') || 'http://localhost:3000';
    const newsUrl = `${siteUrl}/news/${encodeURIComponent(news.slug)}`;
    const text = [news.title, news.excerpt, newsUrl].filter(Boolean).join('\n\n');

    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: channelId,
        text,
        disable_web_page_preview: false,
        reply_markup: {
          inline_keyboard: [[{ text: 'Читати новину', url: newsUrl }]],
        },
      }),
    });

    const data = await response.json();

    if (!response.ok || !data.ok) {
      throw new BadRequestException(data.description || 'Не вдалося опублікувати в Telegram');
    }

    return data.result;
  }
}
