'use client';

import { useEffect, useState } from 'react';
import { publicFetch } from '../lib/api';
import { useI18n } from '../lib/use-i18n';
import type { SiteSettings } from '../types';

type Props = {
  title: string;
  className?: string;
  settingKey?: 'adSidebarTitle' | 'adInFeedTitle' | 'adArticleTitle';
};

export function AdSlot({ title, className = '', settingKey }: Props) {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const { t } = useI18n();

  useEffect(() => {
    publicFetch<SiteSettings>('/settings/public').then(setSettings).catch(() => undefined);
  }, []);

  if (settings && !settings.adsEnabled) return null;

  const resolvedTitle = settingKey && settings ? settings[settingKey] : title;

  return (
    <aside className={`ad-slot ${className}`.trim()} aria-label={t('ads.aria')}>
      <span>{t('ads.placeholder')}</span>
      <strong>{resolvedTitle}</strong>
      <p>{settings?.paidAdsInfo || t('ads.defaultInfo')}</p>
    </aside>
  );
}
