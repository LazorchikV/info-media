'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ReactNode } from 'react';

const items = [
  { href: '/admin', label: 'Дашборд', icon: '⌂' },
  { href: '/admin/news', label: 'Публікації', icon: '▦' },
  { href: '/admin/news/new', label: 'Редактор', icon: '✎' },
  { href: '/admin/reports', label: 'Повідомлені', icon: '□' },
  { href: '/admin/users', label: 'Користувачі', icon: '◉' },
  { href: '/admin/settings', label: 'Налаштування', icon: '⚙' },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <img src="/images/yevhen-info-media-logo.jpg" alt="Євген Інфо Медіа" />
        <h2>Редакційна панель</h2>
        <p>Меню без дії 'Повідомити новину'</p>
        <nav>
          {items.map((item) => {
            const active = item.href === '/admin' ? pathname === item.href : pathname?.startsWith(item.href);
            return (
              <Link className={active ? 'active' : ''} href={item.href} key={item.href}>
                <span>{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <section className="admin-content">{children}</section>
    </div>
  );
}
