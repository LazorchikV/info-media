'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getStoredUser, logout } from '../lib/auth';
import { getLangFromPathname, getLocalePrefixFromPathname } from '../lib/i18n';
import { useI18n } from '../lib/use-i18n';
import type { User } from '../types';

function toggleLocalePath(pathname: string, toEnglish: boolean) {
  if (toEnglish) return pathname === '/' ? '/en' : `/en${pathname}`;
  return pathname.replace(/^\/en/, '') || '/';
}

function isActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/' || pathname === '/en';
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Navbar() {
  const pathname = usePathname() || '/';
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [open, setOpen] = useState(false);
  const currentLang = getLangFromPathname(pathname);
  const langPrefix = getLocalePrefixFromPathname(pathname);
  const isEnglish = currentLang === 'en';
  const isAdmin = pathname === `${langPrefix}/admin` || pathname.startsWith(`${langPrefix}/admin/`);
  const { t } = useI18n();

  useEffect(() => {
    setUser(getStoredUser());
    setOpen(false);
  }, [pathname]);

  function handleLogout() {
    logout();
    setUser(null);
    router.push(langPrefix || '/');
  }

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href={langPrefix || '/'} className="brand">
          <img src="/images/yevhen-info-media-logo.jpg" alt={t('common.brand')} />
          <span>{t('common.brand')}</span>
        </Link>

        <button className="mobile-menu-button" type="button" onClick={() => setOpen((current) => !current)} aria-label={t('nav.menu')}>
          =
        </button>

        <nav className={`nav-links ${open ? 'open' : ''}`}>
          <Link className={isActive(pathname, langPrefix || '/') ? 'active' : ''} href={langPrefix || '/'}>
            {t('nav.news')}
          </Link>
          {!isAdmin && (
            <Link className={isActive(pathname, `${langPrefix}/report`) ? 'active' : ''} href={`${langPrefix}/report`}>
              {t('nav.report')}
            </Link>
          )}
          {user?.role === 'ADMIN' && (
            <>
              <Link className={isActive(pathname, `${langPrefix}/admin`) ? 'active' : ''} href={`${langPrefix}/admin`}>
                {t('nav.admin')}
              </Link>
              <Link className={isActive(pathname, `${langPrefix}/admin/news`) ? 'active' : ''} href={`${langPrefix}/admin/news`}>
                {t('nav.publications')}
              </Link>
              <Link className={isActive(pathname, `${langPrefix}/admin/reports`) ? 'active' : ''} href={`${langPrefix}/admin/reports`}>
                {t('nav.reports')}
              </Link>
              <Link className={isActive(pathname, `${langPrefix}/admin/users`) ? 'active' : ''} href={`${langPrefix}/admin/users`}>
                {t('nav.users')}
              </Link>
            </>
          )}
          {user ? (
            <>
              <Link className={isActive(pathname, `${langPrefix}/profile`) ? 'active' : ''} href={`${langPrefix}/profile`}>
                {t('nav.profile')}
              </Link>
              <button className="link-button" onClick={handleLogout} type="button">
                {t('nav.logout')}
              </button>
            </>
          ) : (
            <>
              <Link className={isActive(pathname, `${langPrefix}/login`) ? 'active' : ''} href={`${langPrefix}/login`}>
                {t('nav.login')}
              </Link>
              <Link className="button small" href={`${langPrefix}/register`}>
                {t('nav.register')}
              </Link>
            </>
          )}
          <Link className="locale-switch" href={toggleLocalePath(pathname, !isEnglish)} aria-label={t('nav.languageSwitch')}>
            <span className={!isEnglish ? 'active' : ''}>UA</span>
            <span className={isEnglish ? 'active' : ''}>EN</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
