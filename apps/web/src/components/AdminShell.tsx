'use client';

import Link from 'next/link';
import { ReactNode } from 'react';
import { usePathname } from 'next/navigation';

type Props = {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
};

const links = [
  { href: '/admin', label: 'Dashboard' },
  { href: '/admin/news', label: 'News' },
  { href: '/admin/reports', label: 'Reported news' },
  { href: '/admin/users', label: 'Users' },
];

export function AdminShell({ title, description, action, children }: Props) {
  const pathname = usePathname();

  return (
    <div className="container page">
      <div className="admin-layout">
        <aside className="admin-sidebar">
          <div className="admin-sidebar-brand">
            <img src="/images/yevhen-info-media-logo.jpg" alt="Євген Інфо Медіа" />
            <strong>Редакційна панель</strong>
          </div>
          <nav className="admin-menu" aria-label="Admin navigation">
            {links.map((link) => {
              const isActive = pathname === link.href || (link.href !== '/admin' && pathname?.startsWith(link.href));

              return (
                <Link key={link.href} className={isActive ? 'active' : ''} href={link.href}>
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        <section className="admin-content">
          <div className="admin-shell-header">
            <div>
              <h1 className="page-title">{title}</h1>
              {description && <p className="lead">{description}</p>}
            </div>
            {action}
          </div>
          {children}
        </section>
      </div>
    </div>
  );
}
