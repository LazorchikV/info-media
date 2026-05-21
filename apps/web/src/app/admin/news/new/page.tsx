import Link from 'next/link';
import { AdminGuard } from '../../../../components/AdminGuard';
import { AdminShell } from '../../../../components/AdminShell';
import { NewsEditor } from '../../../../components/NewsEditor';

export default function NewNewsPage() {
  return (
    <AdminGuard>
      <AdminShell
        title="Нова новина"
        description="Створення української та англійської версії новини з медіа й подальшою публікацією у соцмережах."
        action={
          <Link href="/admin/news" className="button secondary">
            ← Назад
          </Link>
        }
      >
        <NewsEditor />
      </AdminShell>
    </AdminGuard>
  );
}
