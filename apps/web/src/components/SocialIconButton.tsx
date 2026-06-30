'use client';

import { useState } from 'react';

type Props = {
  kind: 'facebook' | 'telegram' | 'instagram' | 'linkedin' | 'copy';
  href?: string;
  title: string;
  onClick?: () => void | Promise<void>;
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
};

const labels = {
  facebook: 'f',
  telegram: '➤',
  instagram: '◎',
  linkedin: 'in',
  copy: '↗',
};

export function SocialIconButton({ kind, href, title, onClick, size = 'medium', disabled }: Props) {
  const [busy, setBusy] = useState(false);
  const className = `social-icon social-${kind} social-${size}`;

  async function handleClick() {
    if (!onClick) return;
    setBusy(true);
    try {
      await onClick();
    } finally {
      setBusy(false);
    }
  }

  if (href) {
    return (
      <a className={className} href={href} target="_blank" rel="noreferrer" aria-label={title} title={title}>
        {labels[kind]}
      </a>
    );
  }

  return (
    <button className={className} type="button" onClick={handleClick} disabled={disabled || busy} aria-label={title} title={title}>
      {labels[kind]}
    </button>
  );
}
