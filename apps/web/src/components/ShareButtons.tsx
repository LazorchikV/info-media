'use client';

import { useState } from 'react';

export function ShareButtons({ title, slug }: { title: string; slug: string }) {
  const [copied, setCopied] = useState(false);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const url = typeof window !== 'undefined' ? window.location.href : `${siteUrl}/news/${slug}`;
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  async function copyLink() {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="share-row">
      <a className="button secondary" href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`} target="_blank" rel="noreferrer">
        Facebook
      </a>
      <a className="button secondary" href={`https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`} target="_blank" rel="noreferrer">
        Telegram
      </a>
      <a className="button secondary" href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`} target="_blank" rel="noreferrer">
        LinkedIn
      </a>
      <button className="button secondary" type="button" onClick={copyLink}>
        {copied ? 'Скопійовано' : 'Копіювати посилання'}
      </button>
    </div>
  );
}
