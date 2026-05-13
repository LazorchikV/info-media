import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReportDto } from './dto/create-report.dto';

@Injectable()
export class ReportsService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async create(dto: CreateReportDto) {
    return this.prisma.newsReport.create({
      data: {
        title: dto.title.trim(),
        description: dto.description.trim(),
        contactName: dto.contactName?.trim() || null,
        contactEmail: dto.contactEmail?.trim() || null,
        contactPhone: dto.contactPhone?.trim() || null,
      },
    });
  }

  async listAdmin() {
    return this.prisma.newsReport.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }
}
