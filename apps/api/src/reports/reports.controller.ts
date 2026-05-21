import { Body, Controller, Get, Inject, Param, Patch, Post } from '@nestjs/common';
import { Role } from '@prisma/client';
import { AuthUser, CurrentUser } from '../auth/decorators/current-user.decorator';
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { NewsService } from '../news/news.service';
import { CreateReportDto } from './dto/create-report.dto';
import { UpdateReportDto } from './dto/update-report.dto';
import { ReportsService } from './reports.service';

@Controller('reports')
export class ReportsController {
  constructor(@Inject(ReportsService) private readonly reports: ReportsService) {}

  @Public()
  @Post()
  create(@Body() dto: CreateReportDto) {
    return this.reports.create(dto);
  }

  @Get('me')
  listMine(@CurrentUser() user: AuthUser) {
    return this.reports.listForUser(user.id);
  }

  @Post('me')
  createMine(@Body() dto: CreateReportDto, @CurrentUser() user: AuthUser) {
    return this.reports.create(dto, user.id);
  }
}

@Roles(Role.ADMIN)
@Controller('admin/reports')
export class AdminReportsController {
  constructor(
    @Inject(ReportsService) private readonly reports: ReportsService,
    @Inject(NewsService) private readonly news: NewsService,
  ) {}

  @Get()
  listAdmin() {
    return this.reports.listAdmin();
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateReportDto) {
    return this.reports.update(id, dto);
  }

  @Post(':id/create-news')
  createNews(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.news.createDraftFromReport(id, user.id);
  }
}
