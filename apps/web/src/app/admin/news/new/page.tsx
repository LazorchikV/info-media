import Link from 'next/link';
import { AdminGuard } from '../../../../components/AdminGuard';
import { NewsEditor } from '../../../../components/NewsEditor';

export default function NewNewsPage() {
  return (
    <AdminGuard>
      <div className="container page">
        <Link href="/admin/news" className="button secondary">
          ← Назад
        </Link>
        <h1 className="page-title">Нова новина</h1>
        <NewsEditor />
      </div>
    </AdminGuard>
  );
}
