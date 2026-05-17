import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async updateMe(userId: string, dto: UpdateProfileDto) {
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: {
        name: dto.name?.trim() || null,
      },
    });

    return this.safeUser(user);
  }

  async listUsers(pageParam?: string, limitParam?: string) {
    const limit = this.normalizePageSize(limitParam);
    const requestedPage = Math.max(1, Number.parseInt(pageParam || '1', 10) || 1);
    const total = await this.prisma.user.count();
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const page = Math.min(requestedPage, totalPages);

    const users = await this.prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
      },
    });

    return {
      items: users,
      total,
      page,
      limit,
      totalPages,
    };
  }

  async createUser(dto: CreateUserDto) {
    const email = dto.email.toLowerCase().trim();
    const existing = await this.prisma.user.findUnique({ where: { email }, select: { id: true } });

    if (existing) {
      throw new BadRequestException('Користувач з таким email вже існує');
    }

    const user = await this.prisma.user.create({
      data: {
        email,
        name: dto.name?.trim() || null,
        role: dto.role,
        passwordHash: await bcrypt.hash(dto.password, 10),
      },
    });

    return this.safeUser(user);
  }

  async updateUser(id: string, dto: UpdateUserDto) {
    const existing = await this.prisma.user.findUnique({ where: { id }, select: { id: true } });

    if (!existing) {
      throw new NotFoundException('Користувача не знайдено');
    }

    const user = await this.prisma.user.update({
      where: { id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name.trim() || null } : {}),
        ...(dto.role !== undefined ? { role: dto.role } : {}),
        ...(dto.password ? { passwordHash: await bcrypt.hash(dto.password, 10) } : {}),
      },
    });

    return this.safeUser(user);
  }

  async removeUser(id: string, currentUserId: string) {
    if (id === currentUserId) {
      throw new BadRequestException('Не можна видалити власний обліковий запис');
    }

    const existing = await this.prisma.user.findUnique({ where: { id }, select: { id: true } });

    if (!existing) {
      throw new NotFoundException('Користувача не знайдено');
    }

    await this.prisma.user.delete({ where: { id } });

    return { ok: true };
  }

  private safeUser(user: { id: string; email: string; name: string | null; role: Role; createdAt: Date }) {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      createdAt: user.createdAt,
    };
  }

  private normalizePageSize(value?: string) {
    const parsed = Number.parseInt(value || '', 10);
    return [25, 50, 100].includes(parsed) ? parsed : 25;
  }
}
