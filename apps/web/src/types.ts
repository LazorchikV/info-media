export type Role = 'USER' | 'ADMIN';
export type NewsStatus = 'DRAFT' | 'PUBLISHED';
export type ReportStatus = 'PENDING' | 'REVIEWED' | 'REJECTED';

export type User = {
  id: string;
  email: string;
  name: string | null;
  role: Role;
  createdAt: string;
};

export type News = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  content: string;
  imageUrl: string | null;
  category: string | null;
  status: NewsStatus;
  publishedAt: string | null;
  fbPostId: string | null;
  tgMessageId: string | null;
  createdAt: string;
  updatedAt: string;
  author?: {
    id: string;
    name: string | null;
    email: string;
  } | null;
};

export type NewsReport = {
  id: string;
  title: string;
  description: string;
  contactName: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  status: ReportStatus;
  createdAt: string;
  updatedAt: string;
};

export type AuthResponse = {
  token: string;
  user: User;
};
