import { IsBoolean, IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateSettingsDto {
  @IsOptional()
  @IsString()
  @MaxLength(160)
  editorialName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(180)
  contactEmail?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  contactPhone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(400)
  address?: string;

  @IsOptional()
  @IsString()
  @MaxLength(3000)
  contacts?: string;

  @IsOptional()
  @IsString()
  @MaxLength(12000)
  publicOfferText?: string;

  @IsOptional()
  @IsBoolean()
  adsEnabled?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  adSidebarTitle?: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  adInFeedTitle?: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  adArticleTitle?: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  paidAdsInfo?: string;
}
