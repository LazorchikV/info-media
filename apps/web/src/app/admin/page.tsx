'use client';

import { useEffect, useState } from 'react';
import { AdminGuard } from '../../components/AdminGuard';
import { AdminShell } from '../../components/AdminShell';
import { SocialIconButton } from '../../components/SocialIconButton';
import { apiFetch } from '../../lib/api';
import type { AdminStats } from '../../types';

export default function AdminPage() {
  const [stats, setStats] = useState<AdminStats>({ published: 0, pending: 0, reports: 0 });

  useEffect(() => {
    apiFetch<AdminStats>('/admin/news/stats').then(setStats).catch(() => undefined);
  }, []);

  return (
    <AdminGuard>
      <div className="container page">
        <AdminShell>
          <h1 className="page-title">Адмін-панель</h1>
          <p className="lead">Огляд редакції, публікацій, повідомлень читачів і соцпублікацій.</p>

          <div className="admin-grid">
            <div className="admin-card"><h2>{stats.published}</h2><strong>Опубліковано</strong></div>
            <div className="admin-card"><h2>{stats.pending}</h2><strong>Очікують</strong></div>
            <div className="admin-card"><h2>{stats.reports}</h2><strong>Повідомлені</strong></div>
          </div>

          <section className="card roadmap-card">
            <h2>Робочий процес редакції</h2>
            <p>1. Створити матеріал → 2. Додати SEO → 3. Вставити медіа в текст → 4. Опублікувати → 5. Надіслати в соцмережі іконками.</p>
            <div className="actions-row">
              <SocialIconButton kind="facebook" title="Facebook" size="large" />
              <SocialIconButton kind="telegram" title="Telegram" size="large" />
              <SocialIconButton kind="instagram" title="Instagram" size="large" />
              <SocialIconButton kind="linkedin" title="LinkedIn" size="large" />
              <SocialIconButton kind="copy" title="Copy link" size="large" />
            </div>
          </section>
        </AdminShell>
      </div>
    </AdminGuard>
  );
}
