import Link from 'next/link';
import { AdminGuard } from '../../../../../../components/AdminGuard';
import { AdminShell } from '../../../../../../components/AdminShell';
import { NewsEditor } from '../../../../../../components/NewsEditor';
import type { Lang } from '../../../../../../types';

export default async function LocalizedEditNewsPage({ params }: { params: Promise<{ lang: Lang; id: string }> }) {
  const { lang, id } = await params;
  const prefix = `/${lang}`;

  return (
    <AdminGuard>
      <div className="container page">
        <AdminShell>
          <Link href={`${prefix}/admin/news`} className="button secondary small">← Назад</Link>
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
