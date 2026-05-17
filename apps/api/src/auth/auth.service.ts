import { BadRequestException, Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { User } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { GoogleAuthDto } from './dto/google-auth.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

type GoogleTokenInfo = {
  aud?: string;
  email?: string;
  email_verified?: string | boolean;
  name?: string;
  sub?: string;
};

@Injectable()
export class AuthService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(JwtService) private readonly jwt: JwtService,
    @Inject(ConfigService) private readonly config: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    const email = dto.email.toLowerCase().trim();
    const existing = await this.prisma.user.findUnique({ where: { email } });

    if (existing) {
      throw new BadRequestException('Користувач з таким email вже існує');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    const user = await this.prisma.user.create({
      data: {
        email,
        passwordHash,
        name: dto.name?.trim() || null,
      },
    });

    return this.issueTokens(user);
  }

  async login(dto: LoginDto) {
    const email = dto.email.toLowerCase().trim();
    const user = await this.prisma.user.findUnique({ where: { email } });

    if (!user) {
      throw new UnauthorizedException('Невірний email або пароль');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.passwordHash);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Невірний email або пароль');
    }

    return this.issueTokens(user);
  }

  async google(dto: GoogleAuthDto) {
    const profile = await this.verifyGoogleCredential(dto.credential);
    const email = profile.email.toLowerCase().trim();
    const existing = await this.prisma.user.findUnique({ where: { email } });

    if (existing) {
      const user = existing.name
        ? existing
        : await this.prisma.user.update({
            where: { id: existing.id },
            data: { name: profile.name || null },
          });

      return this.issueTokens(user);
    }

    const user = await this.prisma.user.create({
      data: {
        email,
        name: profile.name || null,
        passwordHash: await bcrypt.hash(randomUUID(), 10),
      },
    });

    return this.issueTokens(user);
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });

    if (!user) {
      throw new UnauthorizedException('Користувача не знайдено');
    }

    return this.safeUser(user);
  }

  private issueTokens(user: User) {
    const safeUser = this.safeUser(user);
    const token = this.jwt.sign({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      token,
      user: safeUser,
    };
  }

  private async verifyGoogleCredential(credential: string) {
    const clientId = this.config.get<string>('GOOGLE_CLIENT_ID');

    if (!clientId) {
      throw new BadRequestException('Google login is not configured');
    }

    const response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`);

    if (!response.ok) {
      throw new UnauthorizedException('Invalid Google credential');
    }

    const tokenInfo = (await response.json()) as GoogleTokenInfo;

    if (tokenInfo.aud !== clientId || !this.isGoogleEmailVerified(tokenInfo.email_verified) || !tokenInfo.email) {
      throw new UnauthorizedException('Invalid Google credential');
    }

    return {
      email: tokenInfo.email,
      name: tokenInfo.name?.trim() || null,
      googleId: tokenInfo.sub || null,
    };
  }

  private isGoogleEmailVerified(value: GoogleTokenInfo['email_verified']) {
    return value === true || value === 'true';
  }

  private safeUser(user: User) {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      createdAt: user.createdAt,
    };
  }
}
