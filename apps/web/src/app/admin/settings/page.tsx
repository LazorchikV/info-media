'use client';

import { FormEvent, ReactNode, useEffect, useState } from 'react';
import { AdminGuard } from '../../../components/AdminGuard';
import { AdminShell } from '../../../components/AdminShell';
import { apiFetch } from '../../../lib/api';
import { getDefaultSocialResources } from '../../../lib/social-resources';
import { useI18n } from '../../../lib/use-i18n';
import type { SiteSettings, SocialResourceType } from '../../../types';

type SettingsSection = 'contacts' | 'ads' | 'offer' | 'autopublish' | 'reader-resources';

const defaultResources = getDefaultSocialResources();
const sectionIds: SettingsSection[] = ['contacts', 'ads', 'offer', 'autopublish', 'reader-resources'];

const fallback: SiteSettings = {
  id: 'default',
  editorialName: 'Євген Інфо Медіа',
  contactEmail: '',
  contactPhone: '',
  address: '',
  contacts: '',
  publicOfferText: '',
  adsEnabled: true,
  adSidebarTitle: 'Боковий банер',
  adInFeedTitle: 'In-feed реклама між новинами',
  adArticleTitle: 'In-article рекламний блок',
  paidAdsInfo: '',
  autoFacebookPageId: '',
  autoFacebookIntegrationName: '',
  autoFacebookAccessToken: '',
  autoFacebookAccessTokenMasked: null,
  deleteAutoFacebookAccessToken: false,
  autoInstagramBusinessAccountId: '',
  autoInstagramIntegrationName: '',
  autoInstagramAccessToken: '',
  autoInstagramAccessTokenMasked: null,
  deleteAutoInstagramAccessToken: false,
  autoTelegramChannelId: '',
  autoTelegramBotName: '',
  autoTelegramBotToken: '',
  autoTelegramBotTokenMasked: null,
  deleteAutoTelegramBotToken: false,
  autoLinkedInAuthorUrn: '',
  autoLinkedInIntegrationName: '',
  autoLinkedInAccessToken: '',
  autoLinkedInAccessTokenMasked: null,
  deleteAutoLinkedInAccessToken: false,
  socialResources: defaultResources,
  createdAt: '',
  updatedAt: '',
};

function withDefaultResources(settings: SiteSettings): SiteSettings {
  return {
    ...settings,
    autoFacebookAccessToken: '',
    deleteAutoFacebookAccessToken: false,
    autoInstagramAccessToken: '',
    deleteAutoInstagramAccessToken: false,
    autoTelegramBotToken: '',
    deleteAutoTelegramBotToken: false,
    autoLinkedInAccessToken: '',
    deleteAutoLinkedInAccessToken: false,
    socialResources: defaultResources.map((fallbackResource) => ({
      ...fallbackResource,
      ...(settings.socialResources || []).find((resource) => resource.type === fallbackResource.type),
    })),
  };
}

function getSectionFromHash(hash: string): SettingsSection {
  const next = hash.replace('#', '') as SettingsSection;
  return sectionIds.includes(next) ? next : 'contacts';
}

function buildSettingsPayload(settings: SiteSettings) {
  const {
    id,
    createdAt,
    updatedAt,
    autoFacebookAccessTokenMasked,
    autoInstagramAccessTokenMasked,
    autoTelegramBotTokenMasked,
    autoLinkedInAccessTokenMasked,
    ...payload
  } = settings;

  return {
    ...payload,
    socialResources: settings.socialResources.map((resource) => ({
      type: resource.type,
      name: resource.name,
      url: resource.url,
    })),
  };
}

export default function AdminSettingsPage() {
  const { t } = useI18n();
  const [form, setForm] = useState<SiteSettings>(fallback);
  const [activeSection, setActiveSection] = useState<SettingsSection>('contacts');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiFetch<SiteSettings>('/settings')
      .then((settings) => setForm(withDefaultResources(settings)))
      .catch((err) => setError(err instanceof Error ? err.message : t('settings.messages.loadError')));
  }, [t]);

  useEffect(() => {
    const syncHash = () => setActiveSection(getSectionFromHash(window.location.hash));
    const syncSection = (event: Event) => {
      const section = (event as CustomEvent<string>).detail;
      setActiveSection(getSectionFromHash(`#${section}`));
    };

    syncHash();
    window.addEventListener('hashchange', syncHash);
    window.addEventListener('settings-section-change', syncSection);

    return () => {
      window.removeEventListener('hashchange', syncHash);
      window.removeEventListener('settings-section-change', syncSection);
    };
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('');
    setError('');
    setSaving(true);
    try {
      const updated = await apiFetch<SiteSettings>('/settings', { method: 'PATCH', body: JSON.stringify(buildSettingsPayload(form)) });
      setForm(withDefaultResources(updated));
      window.dispatchEvent(new Event('settings-updated'));
      setMessage(t('settings.messages.saved'));
    } catch (err) {
      setError(err instanceof Error ? err.message : t('settings.messages.saveError'));
    } finally {
      setSaving(false);
    }
  }

  function updateResourceUrl(type: SocialResourceType, value: string) {
    setForm((current) => ({
      ...current,
      socialResources: current.socialResources.map((resource) => (resource.type === type ? { ...resource, url: value } : resource)),
    }));
  }

  function renderSection(): ReactNode {
    if (activeSection === 'contacts') {
      return (
        <section className="settings-section">
          <SectionHeader icon="☎" title={t('settings.menu.contacts')} description={t('settings.descriptions.contacts')} />
          <div className="grid two">
            <label>{t('settings.fields.editorialName')}<input value={form.editorialName} onChange={(event) => setForm((current) => ({ ...current, editorialName: event.target.value }))} /></label>
            <label>{t('common.email')}<input value={form.contactEmail || ''} onChange={(event) => setForm((current) => ({ ...current, contactEmail: event.target.value }))} /></label>
          </div>
          <div className="grid two">
            <label>{t('common.phone')}<input value={form.contactPhone || ''} onChange={(event) => setForm((current) => ({ ...current, contactPhone: event.target.value }))} /></label>
            <label>{t('settings.fields.address')}<input value={form.address || ''} onChange={(event) => setForm((current) => ({ ...current, address: event.target.value }))} /></label>
          </div>
          <label>{t('settings.fields.contactsInfo')}<textarea rows={5} value={form.contacts || ''} onChange={(event) => setForm((current) => ({ ...current, contacts: event.target.value }))} /></label>
        </section>
      );
    }

    if (activeSection === 'ads') {
      return (
        <section className="settings-section">
          <SectionHeader icon="▣" title={t('settings.menu.ads')} description={t('settings.descriptions.ads')} />
          <label className="checkbox-row">
            <input type="checkbox" checked={form.adsEnabled} onChange={(event) => setForm((current) => ({ ...current, adsEnabled: event.target.checked }))} />
            {t('settings.fields.adsEnabled')}
          </label>
          <div className="grid two">
            <label>{t('settings.fields.adSidebarTitle')}<input value={form.adSidebarTitle} onChange={(event) => setForm((current) => ({ ...current, adSidebarTitle: event.target.value }))} /></label>
            <label>{t('settings.fields.adInFeedTitle')}<input value={form.adInFeedTitle} onChange={(event) => setForm((current) => ({ ...current, adInFeedTitle: event.target.value }))} /></label>
          </div>
          <label>{t('settings.fields.adArticleTitle')}<input value={form.adArticleTitle} onChange={(event) => setForm((current) => ({ ...current, adArticleTitle: event.target.value }))} /></label>
          <label>{t('settings.fields.paidAdsInfo')}<textarea rows={5} value={form.paidAdsInfo || ''} onChange={(event) => setForm((current) => ({ ...current, paidAdsInfo: event.target.value }))} /></label>
        </section>
      );
    }

    if (activeSection === 'offer') {
      return (
        <section className="settings-section">
          <SectionHeader icon="§" title={t('settings.menu.offer')} description={t('settings.descriptions.offer')} />
          <label>{t('settings.fields.publicOfferText')}<textarea rows={10} value={form.publicOfferText || ''} onChange={(event) => setForm((current) => ({ ...current, publicOfferText: event.target.value }))} /></label>
        </section>
      );
    }

    if (activeSection === 'autopublish') {
      return (
        <section className="settings-section">
          <SectionHeader icon="↗" title={t('settings.menu.autopublish')} description={t('settings.descriptions.autopublish')} />
          <div className="autopublish-grid">
            <CredentialPanel title="Facebook" tokenMasked={form.autoFacebookAccessTokenMasked} deleteLabel={t('settings.fields.deleteToken')} emptyLabel={t('settings.fields.tokenNotAdded')} onDelete={() => setForm((current) => ({ ...current, deleteAutoFacebookAccessToken: true, autoFacebookAccessToken: '', autoFacebookAccessTokenMasked: null }))}>
              <label>{t('settings.fields.autoFacebookPageId')}<input value={form.autoFacebookPageId || ''} onChange={(event) => setForm((current) => ({ ...current, autoFacebookPageId: event.target.value }))} /></label>
              <label>{t('settings.fields.integrationName')}<input value={form.autoFacebookIntegrationName || ''} onChange={(event) => setForm((current) => ({ ...current, autoFacebookIntegrationName: event.target.value }))} /></label>
              <label>{t('settings.fields.accessToken')}<input type="password" value={form.autoFacebookAccessToken || ''} onChange={(event) => setForm((current) => ({ ...current, autoFacebookAccessToken: event.target.value, deleteAutoFacebookAccessToken: false }))} /></label>
            </CredentialPanel>

            <CredentialPanel title="Instagram" tokenMasked={form.autoInstagramAccessTokenMasked} deleteLabel={t('settings.fields.deleteToken')} emptyLabel={t('settings.fields.tokenNotAdded')} onDelete={() => setForm((current) => ({ ...current, deleteAutoInstagramAccessToken: true, autoInstagramAccessToken: '', autoInstagramAccessTokenMasked: null }))}>
              <label>{t('settings.fields.autoInstagramBusinessAccountId')}<input value={form.autoInstagramBusinessAccountId || ''} onChange={(event) => setForm((current) => ({ ...current, autoInstagramBusinessAccountId: event.target.value }))} /></label>
              <label>{t('settings.fields.integrationName')}<input value={form.autoInstagramIntegrationName || ''} onChange={(event) => setForm((current) => ({ ...current, autoInstagramIntegrationName: event.target.value }))} /></label>
              <label>{t('settings.fields.accessToken')}<input type="password" value={form.autoInstagramAccessToken || ''} onChange={(event) => setForm((current) => ({ ...current, autoInstagramAccessToken: event.target.value, deleteAutoInstagramAccessToken: false }))} /></label>
            </CredentialPanel>

            <CredentialPanel title="Telegram" tokenMasked={form.autoTelegramBotTokenMasked} deleteLabel={t('settings.fields.deleteToken')} emptyLabel={t('settings.fields.tokenNotAdded')} onDelete={() => setForm((current) => ({ ...current, deleteAutoTelegramBotToken: true, autoTelegramBotToken: '', autoTelegramBotTokenMasked: null }))}>
              <label>{t('settings.fields.autoTelegramChannelId')}<input value={form.autoTelegramChannelId || ''} onChange={(event) => setForm((current) => ({ ...current, autoTelegramChannelId: event.target.value }))} /></label>
              <label>{t('settings.fields.botName')}<input value={form.autoTelegramBotName || ''} onChange={(event) => setForm((current) => ({ ...current, autoTelegramBotName: event.target.value }))} /></label>
              <label>{t('settings.fields.botToken')}<input type="password" value={form.autoTelegramBotToken || ''} onChange={(event) => setForm((current) => ({ ...current, autoTelegramBotToken: event.target.value, deleteAutoTelegramBotToken: false }))} /></label>
            </CredentialPanel>

            <CredentialPanel title="LinkedIn" tokenMasked={form.autoLinkedInAccessTokenMasked} deleteLabel={t('settings.fields.deleteToken')} emptyLabel={t('settings.fields.tokenNotAdded')} onDelete={() => setForm((current) => ({ ...current, deleteAutoLinkedInAccessToken: true, autoLinkedInAccessToken: '', autoLinkedInAccessTokenMasked: null }))}>
              <label>{t('settings.fields.autoLinkedInAuthorUrn')}<input value={form.autoLinkedInAuthorUrn || ''} onChange={(event) => setForm((current) => ({ ...current, autoLinkedInAuthorUrn: event.target.value }))} /></label>
              <label>{t('settings.fields.integrationName')}<input value={form.autoLinkedInIntegrationName || ''} onChange={(event) => setForm((current) => ({ ...current, autoLinkedInIntegrationName: event.target.value }))} /></label>
              <label>{t('settings.fields.accessToken')}<input type="password" value={form.autoLinkedInAccessToken || ''} onChange={(event) => setForm((current) => ({ ...current, autoLinkedInAccessToken: event.target.value, deleteAutoLinkedInAccessToken: false }))} /></label>
            </CredentialPanel>
          </div>
        </section>
      );
    }

    return (
      <section className="settings-section">
        <SectionHeader icon="◎" title={t('settings.menu.readerResources')} description={t('settings.descriptions.readerResources')} />
        <div className="table-card settings-table">
          <table>
            <thead>
              <tr>
                <th>{t('settings.fields.resourceName')}</th>
                <th>{t('settings.fields.resourceUrl')}</th>
              </tr>
            </thead>
            <tbody>
              {form.socialResources.map((resource) => (
                <tr key={resource.type}>
                  <td><strong>{resource.name}</strong></td>
                  <td><input value={resource.url || ''} onChange={(event) => updateResourceUrl(resource.type, event.target.value)} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    );
  }

  return (
    <AdminGuard>
      <div className="container page">
        <AdminShell>
          <h1 className="page-title">{t('settings.title')}</h1>
          <p className="lead">{t('settings.lead')}</p>
          <form className="form-card wide-form" onSubmit={onSubmit} style={{ marginTop: 42 }}>
            {message && <p className="alert success">{message}</p>}
            {error && <p className="alert error">{error}</p>}
            {renderSection()}
            <button className="button" type="submit" disabled={saving}>{saving ? t('settings.messages.saving') : t('settings.messages.save')}</button>
          </form>
        </AdminShell>
      </div>
    </AdminGuard>
  );
}

function SectionHeader({ icon, title, description }: { icon: string; title: string; description: string }) {
  return (
    <div className="settings-section-header">
      <span>{icon}</span>
      <div>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
    </div>
  );
}

function CredentialPanel({ children, deleteLabel, emptyLabel, onDelete, title, tokenMasked }: { children: ReactNode; deleteLabel: string; emptyLabel: string; onDelete: () => void; title: string; tokenMasked?: string | null }) {
  return (
    <div className="credential-panel">
      <div className="credential-panel-header">
        <h3>{title}</h3>
        {tokenMasked && <button className="button danger small" type="button" onClick={onDelete}>{deleteLabel}</button>}
      </div>
      <p className="credential-token">{tokenMasked ? `Token: ${tokenMasked}` : emptyLabel}</p>
      <div className="grid">{children}</div>
    </div>
  );
}
