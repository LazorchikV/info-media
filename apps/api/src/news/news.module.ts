import { Module } from '@nestjs/common';
import { FacebookService } from './services/facebook.service';
import { InstagramService } from './services/instagram.service';
import { LinkedInService } from './services/linkedin.service';
import { TelegramService } from './services/telegram.service';
import { NewsController, AdminNewsController } from './news.controller';
import { NewsService } from './news.service';

@Module({
  controllers: [NewsController, AdminNewsController],
  providers: [NewsService, TelegramService, FacebookService, InstagramService, LinkedInService],
  exports: [NewsService],
})
export class NewsModule {}
