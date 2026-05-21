import Link from 'next/link';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <img src="/images/yevhen-info-media-logo.jpg" alt="Євген Інфо Медіа" />
          <strong>Євген Інфо Медіа</strong>
          <span>Онлайн-видання з українською та англійською версією, повідомленнями читачів та соціальними публікаціями.</span>
        </div>
        <div className="footer-col">
          <h3>Розділи</h3>
          <Link href="/">Новини</Link>
          <Link href="/report">Повідомити новину</Link>
          <Link href="/en">English version</Link>
        </div>
        <div className="footer-col">
          <h3>Адмінка</h3>
          <Link href="/admin/news">Новини</Link>
          <Link href="/admin/reports">Повідомлені новини</Link>
          <Link href="/admin/users">Користувачі</Link>
        </div>
        <div className="footer-col">
          <h3>Соцмережі</h3>
          <span>Telegram канал</span>
          <span>Facebook сторінка</span>
          <span>Instagram сторінка</span>
        </div>
      </div>
    </footer>
  );
}
