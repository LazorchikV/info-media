'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { getStoredUser, logout } from '../lib/auth';
import type { User } from '../types';

function toggleLocalePath(pathname: string, toEnglish: boolean) {
  if (toEnglish) {
    return pathname === '/' ? '/en' : `/en${pathname}`;
  }

  const nextPath = pathname.replace(/^\/en/, '') || '/';
  return nextPath;
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const isEnglish = pathname?.startsWith('/en');
  const publicPrefix = isEnglish ? '/en' : '';

  const labels = useMemo(
    () => ({
      news: isEnglish ? 'News' : 'Новини',
      report: isEnglish ? 'Report news' : 'Повідомити новину',
      admin: isEnglish ? 'Admin' : 'Адмінка',
      profile: isEnglish ? 'Profile' : 'Профіль',
      logout: isEnglish ? 'Log out' : 'Вийти',
      login: isEnglish ? 'Log in' : 'Увійти',
      register: isEnglish ? 'Register' : 'Реєстрація',
    }),
    [isEnglish],
  );

  useEffect(() => {
    setUser(getStoredUser());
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

        <nav className="nav-links">
          <Link href={publicPrefix || '/'}>{labels.news}</Link>
          <Link href={`${publicPrefix}/report`}>{labels.report}</Link>
          {user?.role === 'ADMIN' && <Link href="/admin">{labels.admin}</Link>}
          {user ? (
            <>
              <Link href="/profile">{labels.profile}</Link>
              <button className="link-button" onClick={handleLogout} type="button">
                {labels.logout}
              </button>
            </>
          ) : (
            <>
              <Link href="/login">{labels.login}</Link>
              <Link href="/register" className="button small">
                {labels.register}
              </Link>
            </>
          )}
          <Link className="locale-switch" href={toggleLocalePath(pathname || '/', !isEnglish)}>
            {isEnglish ? 'UA' : 'EN'}
          </Link>
        </nav>
      </div>
    </header>
  );
}
