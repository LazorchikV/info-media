import Link from 'next/link';
import { AdminGuard } from '../../components/AdminGuard';

export default function AdminPage() {
  return (
    <AdminGuard>
      <div className="container page">
        <h1 className="page-title">Адмін-панель</h1>
        <p className="lead">Керування новинами, повідомленнями читачів та інтеграціями.</p>

        <div className="admin-grid">
          <Link href="/admin/news" className="card admin-card">
            <h2>Новини</h2>
            <p>Створення, редагування, публікація, Telegram/Facebook постинг.</p>
          </Link>

          <Link href="/admin/reports" className="card admin-card">
            <h2>Повідомлені новини</h2>
            <p>Заявки від читачів через форму “Повідомити новину”.</p>
          </Link>
        </div>
      </div>
    </AdminGuard>
  );
}
