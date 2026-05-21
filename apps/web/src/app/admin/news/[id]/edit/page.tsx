import Link from 'next/link';
import { AdminGuard } from '../../../../../components/AdminGuard';
import { AdminShell } from '../../../../../components/AdminShell';
import { NewsEditor } from '../../../../../components/NewsEditor';

export default async function EditNewsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return (
    <AdminGuard>
      <AdminShell
        title="Редагувати новину"
        description="Оновлення тексту, медіа, статусу та мовних версій матеріалу."
        action={
          <Link href="/admin/news" className="button secondary">
            ← Назад
          </Link>
        }
      >
        <NewsEditor id={id} />
      </AdminShell>
    </AdminGuard>
  );
}
