'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ReactNode } from 'react';
import { getLangFromPathname, getLocalePrefixFromPathname } from '../lib/i18n';
import { useI18n } from '../lib/use-i18n';

const items = [
  { href: '/admin', labelKey: 'nav.dashboard', icon: 'H' },
  { href: '/admin/news', labelKey: 'nav.publications', icon: 'P' },
  { href: '/admin/news/new', labelKey: 'nav.editor', icon: 'E' },
  { href: '/admin/reports', labelKey: 'nav.reports', icon: 'R' },
  { href: '/admin/users', labelKey: 'nav.users', icon: 'U' },
  { href: '/admin/settings', labelKey: 'nav.settings', icon: 'S' },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() || '/';
  const currentLang = getLangFromPathname(pathname);
  const langPrefix = getLocalePrefixFromPathname(pathname);
  const { t } = useI18n();

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <img src="/images/yevhen-info-media-logo.jpg" alt={t('common.brand')} />
        <h2>{t('admin.panel')}</h2>
        <p>{t('admin.menuNote')}</p>
        <nav>
          {items.map((item) => {
            const href = `${langPrefix}${item.href}`;
            const active = item.href === '/admin' ? pathname === href : pathname.startsWith(href);
            return (
              <Link className={active ? 'active' : ''} href={href} key={item.href}>
                <span>{item.icon}</span>
                {t(item.labelKey)}
              </Link>
            );
          })}
        </nav>
      </aside>
      <section className="admin-content">{children}</section>
    </div>
  );
}
