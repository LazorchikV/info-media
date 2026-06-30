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
  if (!settings) {
    return defaultResources;
  }

  const resources = settings.socialResources || [];

  return defaultResources
    .map((fallback) => {
      const resource = resources.find((item) => item.type === fallback.type);
      return resource ? { ...fallback, ...resource } : { ...fallback, url: null };
    })
    .filter((resource) => Boolean(resource.url?.trim()));
}

export function getSocialIconKind(type: SocialResourceType) {
  return iconKindByType[type];
}

export function getDefaultSocialResources() {
  return defaultResources.map((resource) => ({ ...resource }));
}
