'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { getLangFromPathname, getLocalePrefixFromPathname } from '../lib/i18n';
import { useI18n } from '../lib/use-i18n';
import { SocialIconButton } from './SocialIconButton';

export function Footer() {
  const pathname = usePathname() || '/';
  const currentLang = getLangFromPathname(pathname);
  const langPrefix = getLocalePrefixFromPathname(pathname);
  const isAdmin = pathname === `${langPrefix}/admin` || pathname.startsWith(`${langPrefix}/admin/`);
  const { t } = useI18n();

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
          <SocialIconButton kind="facebook" href="https://www.facebook.com/" title="Facebook" size="small" />
          <SocialIconButton kind="telegram" href="https://t.me/" title="Telegram" size="small" />
          <SocialIconButton kind="instagram" href="https://www.instagram.com/" title="Instagram" size="small" />
          <SocialIconButton kind="linkedin" href="https://www.linkedin.com/" title="LinkedIn" size="small" />
          <SocialIconButton kind="copy" title={t('common.copyLink')} size="small" onClick={() => navigator.clipboard.writeText(window.location.href)} />
        </div>
      </div>
    </footer>
  );
}
