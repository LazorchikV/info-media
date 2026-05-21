'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SocialIconButton } from './SocialIconButton';

export function Footer() {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin');
  const isEnglish = pathname?.startsWith('/en');
  const publicPrefix = isEnglish ? '/en' : '';

  const nav = isAdmin
    ? [
        ['Новини', '/'],
        ['Адмінка', '/admin'],
        ['Публікації', '/admin/news'],
        ['Повідомлені', '/admin/reports'],
        ['Користувачі', '/admin/users'],
      ]
    : [
        [isEnglish ? 'News' : 'Новини', publicPrefix || '/'],
        [isEnglish ? 'Report news' : 'Повідомити новину', `${publicPrefix}/report`],
        [isEnglish ? 'Profile' : 'Профіль', '/profile'],
        [isEnglish ? 'Public offer' : 'Договір Публічної оферти', '/public-offer'],
      ];

  return (
    <footer className={`site-footer ${isAdmin ? 'admin-footer' : ''}`}>
      <div className="footer-brand">
        <img src="/images/yevhen-info-media-logo.jpg" alt="Євген Інфо Медіа" />
        <div>
          <h2>Євген Інфо Медіа</h2>
          <p>Новинний портал з українською мовою за замовчуванням, англійською версією, читацькими повідомленнями та редакційною публікацією.</p>
          <small>© 2026 Євген Інфо Медіа. Всі права захищені.</small>
        </div>
      </div>
      <div className="footer-nav">
        <strong>Навігація</strong>
        <p>
          {nav.map(([label, href], index) => (
            <span key={href}>
              {index > 0 && ' • '}
              <Link href={href}>{label}</Link>
            </span>
          ))}
        </p>
        <strong>Соцмережі</strong>
        <div className="footer-socials">
          <SocialIconButton kind="facebook" href="https://www.facebook.com/" title="Facebook" size="small" />
          <SocialIconButton kind="telegram" href="https://t.me/" title="Telegram" size="small" />
          <SocialIconButton kind="instagram" href="https://www.instagram.com/" title="Instagram" size="small" />
          <SocialIconButton kind="linkedin" href="https://www.linkedin.com/" title="LinkedIn" size="small" />
          <SocialIconButton kind="copy" title="Copy link" size="small" onClick={() => navigator.clipboard.writeText(window.location.href)} />
        </div>
      </div>
    </footer>
  );
}
