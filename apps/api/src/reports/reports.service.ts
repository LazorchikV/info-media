import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { ReportStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReportDto } from './dto/create-report.dto';
import { UpdateReportDto } from './dto/update-report.dto';

@Injectable()
export class ReportsService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async create(dto: CreateReportDto, userId?: string) {
    return this.prisma.newsReport.create({
      data: {
        title: dto.title.trim(),
        description: dto.description.trim(),
        mediaUrl: dto.mediaUrl?.trim() || null,
        contactName: dto.contactName?.trim() || null,
        contactEmail: dto.contactEmail?.trim() || null,
        contactPhone: dto.contactPhone?.trim() || null,
        userId: userId || null,
      },
    });
  }

  async listForUser(userId: string) {
    return this.prisma.newsReport.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async listAdmin() {
    return this.prisma.newsReport.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async update(id: string, dto: UpdateReportDto) {
    const existing = await this.prisma.newsReport.findUnique({ where: { id }, select: { id: true } });

    if (!existing) {
      throw new NotFoundException('Повідомлення не знайдено');
    }

    const status = dto.status;

    return this.prisma.newsReport.update({
      where: { id },
      data: {
        ...(status ? { status } : {}),
        ...(dto.adminNote !== undefined ? { adminNote: dto.adminNote.trim() || null } : {}),
        ...(status === ReportStatus.PROCESSED || status === ReportStatus.REJECTED ? { processedAt: new Date() } : {}),
      },
    });
  }
}
