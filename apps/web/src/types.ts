export type Role = 'USER' | 'ADMIN';
export type NewsStatus = 'DRAFT' | 'PUBLISHED';
export type ReportStatus = 'PENDING' | 'IN_PROGRESS' | 'PROCESSED' | 'REJECTED';
export type Lang = 'uk' | 'en' | (string & {});
export type NewsCategory = string;
export type SocialResourceType = 'FACEBOOK' | 'INSTAGRAM' | 'TELEGRAM' | 'LINKEDIN';

export type SocialResource = {
  id?: string;
  type: SocialResourceType;
  name: string;
  url: string | null;
};

export type User = {
  id: string;
  email: string;
  name: string | null;
  role: Role;
  createdAt: string;
};

export type PaginatedUsersResponse = {
  items: User[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type News = {
  id: string;
  slug: string;
  titleUk: string;
  titleEn: string | null;
  excerptUk: string | null;
  excerptEn: string | null;
  metaTitleUk: string | null;
  metaTitleEn: string | null;
  metaDescriptionUk: string | null;
  metaDescriptionEn: string | null;
  contentUk: string;
  contentEn: string | null;
  imageUrl: string | null;
  videoUrl: string | null;
  category: string | null;
  status: NewsStatus;
  publishedAt: string | null;
  fbPostId: string | null;
  tgMessageId: string | null;
  instagramMediaId: string | null;
  linkedinPostId: string | null;
  createdAt: string;
  updatedAt: string;
  author?: {
    id: string;
    name: string | null;
    email: string;
  } | null;
};

export type AdminStats = {
  published: number;
  pending: number;
  reports: number;
};

export type NewsReport = {
  id: string;
  title: string;
  description: string;
  mediaUrl: string | null;
  contactName: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  status: ReportStatus;
  adminNote: string | null;
  processedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type SiteSettings = {
  id: string;
  editorialName: string;
  contactEmail: string | null;
  contactPhone: string | null;
  address: string | null;
  contacts: string | null;
  publicOfferText: string | null;
  adsEnabled: boolean;
  adSidebarTitle: string;
  adInFeedTitle: string;
  adArticleTitle: string;
  paidAdsInfo: string | null;
  autoFacebookPageId: string | null;
  autoFacebookIntegrationName: string | null;
  autoFacebookAccessToken?: string;
  autoFacebookAccessTokenMasked: string | null;
  deleteAutoFacebookAccessToken?: boolean;
  autoInstagramBusinessAccountId: string | null;
  autoInstagramIntegrationName: string | null;
  autoInstagramAccessToken?: string;
  autoInstagramAccessTokenMasked: string | null;
  deleteAutoInstagramAccessToken?: boolean;
  autoTelegramChannelId: string | null;
  autoTelegramBotName: string | null;
  autoTelegramBotToken?: string;
  autoTelegramBotTokenMasked: string | null;
  deleteAutoTelegramBotToken?: boolean;
  autoLinkedInAuthorUrn: string | null;
  autoLinkedInIntegrationName: string | null;
  autoLinkedInAccessToken?: string;
  autoLinkedInAccessTokenMasked: string | null;
  deleteAutoLinkedInAccessToken?: boolean;
  socialResources: SocialResource[];
  createdAt: string;
  updatedAt: string;
};

export type AuthResponse = {
  token: string;
  user: User;
};

export type MediaUploadResponse = {
  url: string;
  relativeUrl: string;
  contentType: string;
  size: number;
  fileName: string;
};
