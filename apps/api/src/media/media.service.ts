import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'crypto';
import { mkdir, writeFile } from 'fs/promises';
import { join, extname } from 'path';
import { UploadMediaDto } from './dto/upload-media.dto';

const ALLOWED_CONTENT_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'video/mp4',
  'video/webm',
  'video/ogg',
]);

const EXTENSIONS_BY_CONTENT_TYPE: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'video/mp4': '.mp4',
  'video/webm': '.webm',
  'video/ogg': '.ogv',
};

@Injectable()
export class MediaService {
  constructor(@Inject(ConfigService) private readonly config: ConfigService) {}

  async upload(dto: UploadMediaDto) {
    const contentType = dto.contentType.trim().toLowerCase();

    if (!ALLOWED_CONTENT_TYPES.has(contentType)) {
      throw new BadRequestException('Дозволені лише зображення JPG/PNG/WebP/GIF або відео MP4/WebM/OGG');
    }

    const match = dto.dataUrl.match(/^data:([^;]+);base64,(.+)$/);
    const base64 = match ? match[2] : dto.dataUrl;
    const buffer = Buffer.from(base64, 'base64');

    const maxMb = Number(this.config.get<string>('UPLOAD_MAX_MB') || '25');
    const maxBytes = maxMb * 1024 * 1024;

    if (!buffer.length || buffer.length > maxBytes) {
      throw new BadRequestException(`Файл порожній або більший за ${maxMb} MB`);
    }

    const uploadsDir = this.config.get<string>('UPLOADS_DIR') || 'uploads';
    const now = new Date();
    const yearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const targetDir = join(process.cwd(), uploadsDir, yearMonth);
    await mkdir(targetDir, { recursive: true });

    const originalExtension = extname(dto.fileName).toLowerCase();
    const extension = EXTENSIONS_BY_CONTENT_TYPE[contentType] || originalExtension || '';
    const safeBase = dto.fileName
      .replace(originalExtension, '')
      .toLowerCase()
      .replace(/[^a-z0-9а-яіїєґ_-]+/gi, '-')
      .replace(/-{2,}/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'media';
    const fileName = `${safeBase}-${randomUUID()}${extension}`;
    const absolutePath = join(targetDir, fileName);

    await writeFile(absolutePath, buffer);

    const apiPublicUrl = this.config.get<string>('API_PUBLIC_URL') || `http://localhost:${this.config.get<string>('PORT') || '4000'}`;
    const relativeUrl = `/uploads/${yearMonth}/${fileName}`;

    return {
      url: `${apiPublicUrl}${relativeUrl}`,
      relativeUrl,
      contentType,
      size: buffer.length,
      fileName,
    };
  }
}
