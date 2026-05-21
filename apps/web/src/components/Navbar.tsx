'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { getStoredUser, logout } from '../lib/auth';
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
  const isEnglish = pathname.startsWith('/en');
  const isAdmin = pathname.startsWith('/admin');
  const publicPrefix = isEnglish ? '/en' : '';

  const labels = useMemo(
    () => ({
      news: isEnglish ? 'News' : 'Новини',
      report: isEnglish ? 'Report news' : 'Повідомити новину',
      admin: isEnglish ? 'Admin' : 'Адмінка',
      publications: isEnglish ? 'Publications' : 'Публікації',
      reports: isEnglish ? 'Reports' : 'Повідомлені',
      users: isEnglish ? 'Users' : 'Користувачі',
      profile: isEnglish ? 'Profile' : 'Профіль',
      logout: isEnglish ? 'Log out' : 'Вийти',
      login: isEnglish ? 'Log in' : 'Увійти',
      register: isEnglish ? 'Register' : 'Реєстрація',
    }),
    [isEnglish],
  );

  useEffect(() => {
    setUser(getStoredUser());
    setOpen(false);
  }, [pathname]);

  function handleLogout() {
    logout();
    setUser(null);
    router.push(isEnglish ? '/en' : '/');
  }

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href={isEnglish ? '/en' : '/'} className="brand">
          <img src="/images/yevhen-info-media-logo.jpg" alt="Євген Інфо Медіа" />
          <span>Євген Інфо Медіа</span>
        </Link>

        <button className="mobile-menu-button" type="button" onClick={() => setOpen((current) => !current)} aria-label="Menu">
          ≡
        </button>

        <nav className={`nav-links ${open ? 'open' : ''}`}>
          <Link className={isActive(pathname, publicPrefix || '/') ? 'active' : ''} href={publicPrefix || '/'}>
            {labels.news}
          </Link>
          {!isAdmin && (
            <Link className={isActive(pathname, `${publicPrefix}/report`) ? 'active' : ''} href={`${publicPrefix}/report`}>
              {labels.report}
            </Link>
          )}
          {user?.role === 'ADMIN' && (
            <>
              <Link className={isActive(pathname, '/admin') ? 'active' : ''} href="/admin">
                {labels.admin}
              </Link>
              <Link className={isActive(pathname, '/admin/news') ? 'active' : ''} href="/admin/news">
                {labels.publications}
              </Link>
              <Link className={isActive(pathname, '/admin/reports') ? 'active' : ''} href="/admin/reports">
                {labels.reports}
              </Link>
              <Link className={isActive(pathname, '/admin/users') ? 'active' : ''} href="/admin/users">
                {labels.users}
              </Link>
            </>
          )}
          {user ? (
            <>
              <Link className={isActive(pathname, '/profile') ? 'active' : ''} href="/profile">
                {labels.profile}
              </Link>
              <button className="link-button" onClick={handleLogout} type="button">
                {labels.logout}
              </button>
            </>
          ) : (
            <>
              <Link className={isActive(pathname, '/login') ? 'active' : ''} href="/login">
                {labels.login}
              </Link>
              <Link className="button small" href="/register">
                {labels.register}
              </Link>
            </>
          )}
          <Link className="locale-switch" href={toggleLocalePath(pathname, !isEnglish)} aria-label="Language switch">
            <span className={!isEnglish ? 'active' : ''}>UA</span>
            <span className={isEnglish ? 'active' : ''}>EN</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
