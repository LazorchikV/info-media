'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ReactNode, useEffect, useState } from 'react';
import { getLocalePrefixFromPathname } from '../lib/i18n';
import { useI18n } from '../lib/use-i18n';

const items = [
  { href: '/admin', labelKey: 'nav.dashboard', icon: '⌂' },
  { href: '/admin/news', labelKey: 'nav.publications', icon: '▦' },
  { href: '/admin/news/new', labelKey: 'nav.editor', icon: '✎' },
  { href: '/admin/reports', labelKey: 'nav.reports', icon: '□' },
  { href: '/admin/users', labelKey: 'nav.users', icon: '◉' },
  {
    href: '/admin/settings',
    labelKey: 'nav.settings',
    icon: '⚙',
    children: [
      { hash: '#contacts', labelKey: 'settings.menu.contacts', icon: '☎' },
      { hash: '#ads', labelKey: 'settings.menu.ads', icon: '▣' },
      { hash: '#offer', labelKey: 'settings.menu.offer', icon: '§' },
      { hash: '#autopublish', labelKey: 'settings.menu.autopublish', icon: '↗' },
      { hash: '#reader-resources', labelKey: 'settings.menu.readerResources', icon: '◎' },
    ],
  },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() || '/';
  const langPrefix = getLocalePrefixFromPathname(pathname);
  const { t } = useI18n();
  const [activeHash, setActiveHash] = useState('#contacts');

  useEffect(() => {
    const syncHash = () => setActiveHash(window.location.hash || '#contacts');

    syncHash();
    window.addEventListener('hashchange', syncHash);

    return () => window.removeEventListener('hashchange', syncHash);
  }, [pathname]);

  function selectSettingsSection(hash: string) {
    setActiveHash(hash);
    window.dispatchEvent(new CustomEvent('settings-section-change', { detail: hash.replace('#', '') }));
  }

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <h2>{t('admin.panel')}</h2>
        <p>{t('admin.menuNote')}</p>
        <nav>
          {items.map((item) => {
            const href = `${langPrefix}${item.href}`;
            const active = item.href === '/admin' ? pathname === href : pathname.startsWith(href);

            return (
              <div className="admin-nav-item" key={item.href}>
                <Link className={active ? 'active' : ''} href={href}>
                  <span>{item.icon}</span>
                  {t(item.labelKey)}
                </Link>
                {active && item.children && (
                  <div className="admin-subnav">
                    {item.children.map((child) => {
                      const childActive = activeHash === child.hash;

                      return (
                        <Link
                          className={childActive ? 'active' : ''}
                          href={`${href}${child.hash}`}
                          key={child.hash}
                          onClick={() => selectSettingsSection(child.hash)}
                        >
                          <span>{child.icon}</span>
                          {t(child.labelKey)}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </aside>
      <section className="admin-content">{children}</section>
    </div>
  );
}
