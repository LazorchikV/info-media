import { Body, Controller, Delete, Get, Inject, Param, Patch, Post } from '@nestjs/common';
import { Role } from '@prisma/client';
import { AuthUser, CurrentUser } from '../auth/decorators/current-user.decorator';
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { CreateNewsDto } from './dto/create-news.dto';
import { UpdateNewsDto } from './dto/update-news.dto';
import { NewsService } from './news.service';

@Controller('news')
export class NewsController {
  constructor(@Inject(NewsService) private readonly news: NewsService) {}

  @Public()
  @Get()
  listPublished() {
    return this.news.listPublished();
  }

  @Public()
  @Get('categories')
  listCategories() {
    return this.news.listPublishedCategories();
  }

  @Public()
  @Get(':slug')
  findBySlug(@Param('slug') slug: string) {
    return this.news.findPublishedBySlug(slug);
  }
}

@Roles(Role.ADMIN)
@Controller('admin/news')
export class AdminNewsController {
  constructor(@Inject(NewsService) private readonly news: NewsService) {}

  @Get()
  listAdmin() {
    return this.news.listAdmin();
  }

  @Get('stats')
  getStats() {
    return this.news.getAdminStats();
  }

  @Get(':id')
  findAdminById(@Param('id') id: string) {
    return this.news.findAdminById(id);
  }

  @Post()
  create(@Body() dto: CreateNewsDto, @CurrentUser() user: AuthUser) {
    return this.news.create(dto, user.id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateNewsDto) {
    return this.news.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.news.remove(id);
  }

  @Post(':id/publish')
  publish(@Param('id') id: string) {
    return this.news.publish(id);
  }

  @Post(':id/post-telegram')
  postTelegram(@Param('id') id: string) {
    return this.news.postToTelegram(id);
  }

  @Post(':id/post-facebook')
  postFacebook(@Param('id') id: string) {
    return this.news.postToFacebook(id);
  }

  @Post(':id/post-instagram')
  postInstagram(@Param('id') id: string) {
    return this.news.postToInstagram(id);
  }

  @Post(':id/post-linkedin')
  postLinkedIn(@Param('id') id: string) {
    return this.news.postToLinkedIn(id);
  }
}
