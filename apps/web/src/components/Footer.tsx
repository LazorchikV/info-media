'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { getLocalePrefixFromPathname } from '../lib/i18n';
import { publicFetch } from '../lib/api';
import { getReaderSocialResources, getSocialIconKind } from '../lib/social-resources';
import { useI18n } from '../lib/use-i18n';
import type { SiteSettings } from '../types';
import { SocialIconButton } from './SocialIconButton';

export function Footer() {
  const pathname = usePathname() || '/';
  const langPrefix = getLocalePrefixFromPathname(pathname);
  const isAdmin = pathname === `${langPrefix}/admin` || pathname.startsWith(`${langPrefix}/admin/`);
  const { t } = useI18n();
  const [settings, setSettings] = useState<SiteSettings | null>(null);

  useEffect(() => {
    let active = true;

    function loadSettings() {
      publicFetch<SiteSettings>('/settings/public')
        .then((nextSettings) => {
          if (active) {
            setSettings(nextSettings);
          }
        })
        .catch(() => undefined);
    }

    loadSettings();
    window.addEventListener('settings-updated', loadSettings);

    return () => {
      active = false;
      window.removeEventListener('settings-updated', loadSettings);
    };
  }, [pathname]);

  const customContacts = settings?.contacts
    ?.split('\n')
    .map((line) => line.trim())
    .filter(Boolean) || [];
  const hasContacts = Boolean(settings?.contactEmail || settings?.contactPhone || settings?.address || customContacts.length);
  const socialResources = getReaderSocialResources(settings);

  const nav = isAdmin
    ? [
        [t('nav.news'), langPrefix || '/'],
        [t('nav.admin'), `${langPrefix}/admin`],
        [t('nav.publications'), `${langPrefix}/admin/news`],
        [t('nav.reports'), `${langPrefix}/admin/reports`],
        [t('nav.users'), `${langPrefix}/admin/users`],
      ]
    : [
        [t('nav.news'), langPrefix || '/'],
        [t('nav.report'), `${langPrefix}/report`],
        [t('nav.profile'), `${langPrefix}/profile`],
        [t('footer.publicOffer'), `${langPrefix}/public-offer`],
      ];

  return (
    <footer className={`site-footer ${isAdmin ? 'admin-footer' : ''}`}>
      <div className="footer-brand">
        <img src="/images/yevhen-info-media-logo.jpg" alt={t('common.brand')} />
        <div>
          <h2>{t('common.brand')}</h2>
          <p>{t('footer.description')}</p>
          {hasContacts && (
            <div className="footer-contacts">
              <strong>{t('footer.ourContacts')}</strong>
              {settings?.contactEmail && <a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a>}
              {settings?.contactPhone && <a href={`tel:${settings.contactPhone.replace(/[^\d+]/g, '')}`}>{settings.contactPhone}</a>}
              {settings?.address && <span>{settings.address}</span>}
              {customContacts.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </div>
          )}
          <small>{t('footer.copyright')}</small>
        </div>
      </div>
      <div className="footer-nav">
        <strong>{t('footer.navigation')}</strong>
        <p>
          {nav.map(([label, href], index) => (
            <span key={href}>
              {index > 0 && ' - '}
              <Link href={href}>{label}</Link>
            </span>
          ))}
        </p>
        <strong>{t('footer.socials')}</strong>
        <div className="footer-socials">
          {socialResources.map((resource) => (
            <SocialIconButton key={resource.type} kind={getSocialIconKind(resource.type)} href={resource.url || undefined} title={resource.name} size="small" />
          ))}
          <SocialIconButton kind="copy" title={t('common.copyLink')} size="small" onClick={() => navigator.clipboard.writeText(window.location.href)} />
        </div>
      </div>
    </footer>
  );
}
