'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getStoredUser, logout } from '../lib/auth';
import type { User } from '../types';

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    setUser(getStoredUser());
  }, [pathname]);

  function handleLogout() {
    logout();
    setUser(null);
    router.push('/');
  }

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="brand">
          Новинний MVP
        </Link>

        <nav className="nav-links">
          <Link href="/">Новини</Link>
          <Link href="/report">Повідомити новину</Link>
          {user?.role === 'ADMIN' && <Link href="/admin">Адмінка</Link>}
          {user ? (
            <>
              <Link href="/profile">Профіль</Link>
              <button className="link-button" onClick={handleLogout} type="button">
                Вийти
              </button>
            </>
          ) : (
            <>
              <Link href="/login">Увійти</Link>
              <Link href="/register" className="button small">
                Реєстрація
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
