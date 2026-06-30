'use client';

import { SocialIconButton } from './SocialIconButton';
import { useI18n } from '../lib/use-i18n';

export function ShareButtons({ title, slug }: { title: string; slug: string }) {
  const { t } = useI18n();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const url = typeof window !== 'undefined' ? window.location.href : `${siteUrl}/news/${slug}`;
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  return (
    <div className="share-row">
      <SocialIconButton kind="facebook" href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`} title="Facebook" size="large" />
      <SocialIconButton kind="telegram" href={`https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`} title="Telegram" size="large" />
      <SocialIconButton kind="instagram" href="https://www.instagram.com/" title="Instagram" size="large" />
      <SocialIconButton kind="linkedin" href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`} title="LinkedIn" size="large" />
      <SocialIconButton kind="copy" title={t('common.copyLink')} size="large" onClick={() => navigator.clipboard.writeText(url)} />
    </div>
  );
}
