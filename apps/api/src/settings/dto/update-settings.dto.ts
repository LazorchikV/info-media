import { Type } from 'class-transformer';
import { IsArray, IsBoolean, IsIn, IsOptional, IsString, MaxLength, ValidateNested } from 'class-validator';

const socialResourceTypes = ['FACEBOOK', 'INSTAGRAM', 'TELEGRAM', 'LINKEDIN'] as const;

export class UpdateSocialResourceDto {
  @IsString()
  @IsIn(socialResourceTypes)
  type!: (typeof socialResourceTypes)[number];

  @IsString()
  @MaxLength(80)
  name!: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  url?: string;
}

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

  @IsOptional()
  @IsString()
  @MaxLength(180)
  autoFacebookPageId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  autoFacebookIntegrationName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  autoFacebookAccessToken?: string;

  @IsOptional()
  @IsBoolean()
  deleteAutoFacebookAccessToken?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(180)
  autoInstagramBusinessAccountId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  autoInstagramIntegrationName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  autoInstagramAccessToken?: string;

  @IsOptional()
  @IsBoolean()
  deleteAutoInstagramAccessToken?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(180)
  autoTelegramChannelId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  autoTelegramBotName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  autoTelegramBotToken?: string;

  @IsOptional()
  @IsBoolean()
  deleteAutoTelegramBotToken?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(220)
  autoLinkedInAuthorUrn?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  autoLinkedInIntegrationName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  autoLinkedInAccessToken?: string;

  @IsOptional()
  @IsBoolean()
  deleteAutoLinkedInAccessToken?: boolean;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateSocialResourceDto)
  socialResources?: UpdateSocialResourceDto[];
}
