import { Body, Controller, Get, Inject, Post } from '@nestjs/common';
import { Role } from '@prisma/client';
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { CreateReportDto } from './dto/create-report.dto';
import { ReportsService } from './reports.service';

@Controller('reports')
export class ReportsController {
  constructor(@Inject(ReportsService) private readonly reports: ReportsService) {}

  @Public()
  @Post()
  create(@Body() dto: CreateReportDto) {
    return this.reports.create(dto);
  }
}

@Roles(Role.ADMIN)
@Controller('admin/reports')
export class AdminReportsController {
  constructor(@Inject(ReportsService) private readonly reports: ReportsService) {}

  @Get()
  listAdmin() {
    return this.reports.listAdmin();
  }
}
