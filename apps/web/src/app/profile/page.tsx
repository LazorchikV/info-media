'use client';

import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import { apiFetch } from '../../lib/api';
import { logout, updateStoredUser } from '../../lib/auth';
import { getLocalePrefixFromPathname } from '../../lib/i18n';
import { useI18n } from '../../lib/use-i18n';
import type { User } from '../../types';

export default function ProfilePage() {
  const router = useRouter();
  const pathname = typeof window !== 'undefined' ? window.location.pathname : '/';
  const langPrefix = getLocalePrefixFromPathname(pathname);
  const { t } = useI18n();
  const [user, setUser] = useState<User | null>(null);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const inviteLink = useMemo(() => {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000');
    return user ? `${siteUrl}${langPrefix}/register?ref=${encodeURIComponent(user.id)}` : `${siteUrl}${langPrefix}/register`;
  }, [langPrefix, user]);

  useEffect(() => {
    apiFetch<User>('/auth/me')
      .then((me) => { setUser(me); setName(me.name || ''); updateStoredUser(me); })
      .catch(() => { logout(); router.replace(`${langPrefix}/login`); });
  }, [langPrefix, router]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(''); setError('');
    try {
      const updated = await apiFetch<User>('/users/me', { method: 'PATCH', body: JSON.stringify({ name }) });
      setUser(updated); updateStoredUser(updated); setMessage(t('profile.updated'));
    } catch (err) {
      setError(err instanceof Error ? err.message : t('profile.updateError'));
    }
  }

  async function copyInviteLink() {
    await navigator.clipboard.writeText(inviteLink);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  if (!user) return <div className="container page">{t('common.loading')}</div>;

  return (
    <div className="container page">
      <div className="actions-row page-actions">
        <h1 className="page-title">{t('profile.title')}</h1>
        <div className="actions-row">
          <a className="button secondary" href={`${langPrefix}/profile/reports`}>{t('profile.reportedNews')}</a>
          <a className="button" href={`${langPrefix}/profile/reports`}>{t('profile.reportNews')}</a>
        </div>
      </div>
      <div className="profile-grid">
        <form className="form-card" onSubmit={onSubmit}>
          {message && <p className="alert success">{message}</p>}
          {error && <p className="alert error">{error}</p>}
          <label>{t('common.email')}<input value={user.email} disabled /></label>
          <label>{t('profile.role')}<input value={user.role} disabled /></label>
          <label>{t('common.name')}<input value={name} onChange={(event) => setName(event.target.value)} /></label>
          <button className="button" type="submit">{t('profile.save')}</button>
        </form>
        <section className="form-card invite-card">
          <h2>{t('profile.inviteTitle')}</h2>
          <p>{t('profile.inviteText')}</p>
          <input value={inviteLink} readOnly />
          <button className="button" type="button" onClick={copyInviteLink}>{copied ? t('profile.copied') : t('profile.copyInvite')}</button>
        </section>
      </div>
    </div>
  );
}
