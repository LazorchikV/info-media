import { NewsStatus } from '@prisma/client';
import { IsEnum, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class UpdateNewsDto {
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(220)
  titleUk?: string;

  @IsOptional()
  @IsString()
  @MaxLength(220)
  titleEn?: string;

  @IsOptional()
  @IsString()
  @MaxLength(700)
  excerptUk?: string;

  @IsOptional()
  @IsString()
  @MaxLength(700)
  excerptEn?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  slug?: string;

  @IsOptional()
  @IsString()
  @MaxLength(220)
  metaTitleUk?: string;

  @IsOptional()
  @IsString()
  @MaxLength(220)
  metaTitleEn?: string;

  @IsOptional()
  @IsString()
  @MaxLength(320)
  metaDescriptionUk?: string;

  @IsOptional()
  @IsString()
  @MaxLength(320)
  metaDescriptionEn?: string;

  @IsOptional()
  @IsString()
  @MinLength(10)
  contentUk?: string;

  @IsOptional()
  @IsString()
  contentEn?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1200)
  imageUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1200)
  videoUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  category?: string;

  @IsOptional()
  @IsEnum(NewsStatus)
  status?: NewsStatus;
}
