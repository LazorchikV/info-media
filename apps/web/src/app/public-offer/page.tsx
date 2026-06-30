import { publicFetch } from '../../lib/api';
import type { SiteSettings } from '../../types';

async function getSettings() {
  try {
    return await publicFetch<SiteSettings>('/settings/public');
  } catch {
    return null;
  }
}

export default async function PublicOfferPage() {
  const settings = await getSettings();
  const text = settings?.publicOfferText || 'Текст Договору Публічної оферти буде додано редакцією в адмін-панелі.';

  return (
    <div className="container page article">
      <h1 className="page-title">Договір Публічної оферти</h1>
      <section className="card article-content" style={{ marginTop: 36 }}>
        {text.split('\n').map((line, index) => (
          <p key={`${line}-${index}`}>{line || '\u00A0'}</p>
        ))}
      </section>
    </div>
  );
}
