'use client';

import { useEffect, useState } from 'react';
import { AdminGuard } from '../../components/AdminGuard';
import { AdminShell } from '../../components/AdminShell';
import { SocialIconButton } from '../../components/SocialIconButton';
import { apiFetch } from '../../lib/api';
import { useI18n } from '../../lib/use-i18n';
import type { AdminStats } from '../../types';

export default function AdminPage() {
  const { t } = useI18n();
  const [stats, setStats] = useState<AdminStats>({ published: 0, pending: 0, reports: 0 });

  useEffect(() => {
    apiFetch<AdminStats>('/admin/news/stats').then(setStats).catch(() => undefined);
  }, []);

  return (
    <AdminGuard>
      <div className="container page">
        <AdminShell>
          <h1 className="page-title">{t('admin.dashboardTitle')}</h1>
          <p className="lead">{t('admin.dashboardLead')}</p>

          <div className="admin-grid">
            <div className="admin-card"><h2>{stats.published}</h2><strong>{t('admin.published')}</strong></div>
            <div className="admin-card"><h2>{stats.pending}</h2><strong>{t('admin.pending')}</strong></div>
            <div className="admin-card"><h2>{stats.reports}</h2><strong>{t('admin.reported')}</strong></div>
          </div>

          <section className="card roadmap-card">
            <h2>{t('admin.workflowTitle')}</h2>
            <p>{t('admin.workflowText')}</p>
            <div className="actions-row">
              <SocialIconButton kind="facebook" title="Facebook" size="large" />
              <SocialIconButton kind="telegram" title="Telegram" size="large" />
              <SocialIconButton kind="instagram" title="Instagram" size="large" />
              <SocialIconButton kind="linkedin" title="LinkedIn" size="large" />
              <SocialIconButton kind="copy" title={t('common.copyLink')} size="large" />
            </div>
          </section>
        </AdminShell>
      </div>
    </AdminGuard>
  );
}
