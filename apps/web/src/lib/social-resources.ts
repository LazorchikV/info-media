import type { SiteSettings, SocialResource, SocialResourceType } from '../types';

const defaultResources: SocialResource[] = [
  { type: 'FACEBOOK', name: 'Facebook', url: 'https://www.facebook.com/' },
  { type: 'TELEGRAM', name: 'Telegram channel', url: 'https://t.me/' },
  { type: 'INSTAGRAM', name: 'Instagram', url: 'https://www.instagram.com/' },
  { type: 'LINKEDIN', name: 'LinkedIn', url: 'https://www.linkedin.com/' },
];

const iconKindByType = {
  FACEBOOK: 'facebook',
  TELEGRAM: 'telegram',
  INSTAGRAM: 'instagram',
  LINKEDIN: 'linkedin',
} as const;

export function getReaderSocialResources(settings?: SiteSettings | null) {
  const resources = settings?.socialResources?.length ? settings.socialResources : defaultResources;

  return defaultResources
    .map((fallback) => resources.find((resource) => resource.type === fallback.type) || fallback)
    .filter((resource) => Boolean(resource.url));
}

export function getSocialIconKind(type: SocialResourceType) {
  return iconKindByType[type];
}

export function getDefaultSocialResources() {
  return defaultResources.map((resource) => ({ ...resource }));
}
