import Link from 'next/link';
import { AdminGuard } from '../../../../../components/AdminGuard';
import { NewsEditor } from '../../../../../components/NewsEditor';

export default async function EditNewsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return (
    <AdminGuard>
      <div className="container page">
        <Link href="/admin/news" className="button secondary">
          ← Назад
        </Link>
        <h1 className="page-title">Редагувати новину</h1>
        <NewsEditor id={id} />
      </div>
    </AdminGuard>
  );
}
