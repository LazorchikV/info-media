import Link from 'next/link';
import { AdminGuard } from '../../components/AdminGuard';
import { AdminShell } from '../../components/AdminShell';

export default function AdminPage() {
  return (
    <AdminGuard>
      <AdminShell title="Адмін-панель" description="Керування новинами, повідомленнями читачів, користувачами та інтеграціями.">
        <div className="admin-grid">
          <Link href="/admin/news" className="card admin-card">
            <h2>Новини</h2>
            <p>Українська/англійська версії, медіа, публікація, Telegram/Facebook/Instagram постинг.</p>
          </Link>

          <Link href="/admin/reports" className="card admin-card">
            <h2>Повідомлені новини</h2>
            <p>Заявки від читачів через форму “Повідомити новину” зі статусами обробки.</p>
          </Link>

          <Link href="/admin/users" className="card admin-card">
            <h2>Користувачі</h2>
            <p>Створення нового адміністратора або користувача та зміна ролей.</p>
          </Link>
        </div>
      </AdminShell>
    </AdminGuard>
  );
}
