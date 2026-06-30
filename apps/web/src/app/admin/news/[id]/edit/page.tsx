import Link from 'next/link';
import { AdminGuard } from '../../../../../components/AdminGuard';
import { AdminShell } from '../../../../../components/AdminShell';
import { NewsEditor } from '../../../../../components/NewsEditor';

export default async function EditNewsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <AdminGuard>
      <div className="container page">
        <AdminShell>
          <Link href="/admin/news" className="button secondary small">← Назад</Link>
          <h1 className="page-title" style={{ marginTop: 22 }}>Редагувати новину</h1>
          <p className="lead">Контент + SEO + автопублікація. Медіа можна вставляти прямо всередині тексту.</p>
          <div style={{ marginTop: 44 }}>
            <NewsEditor id={id} />
          </div>
        </AdminShell>
      </div>
    </AdminGuard>
  );
}
