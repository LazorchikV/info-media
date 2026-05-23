'use client';

import Script from 'next/script';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { apiFetch } from '../lib/api';
import { saveAuth } from '../lib/auth';
import { getLangFromPathname, getLocalePrefixFromPathname } from '../lib/i18n';
import { useI18n } from '../lib/use-i18n';
import type { AuthResponse } from '../types';

type GoogleCredentialResponse = {
  credential?: string;
};

type GoogleAccounts = {
  accounts: {
    id: {
      initialize: (options: { client_id: string; callback: (response: GoogleCredentialResponse) => void }) => void;
      renderButton: (parent: HTMLElement, options: { theme: string; size: string; text: string; width?: number }) => void;
    };
  };
};

declare global {
  interface Window {
    google?: GoogleAccounts;
  }
}

type Props = {
  mode: 'login' | 'register';
  onError: (message: string) => void;
};

const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

export function GoogleSignInButton({ mode, onError }: Props) {
  const router = useRouter();
  const pathname = usePathname() || '/';
  const currentLang = getLangFromPathname(pathname);
  const langPrefix = getLocalePrefixFromPathname(pathname);
  const buttonRef = useRef<HTMLDivElement>(null);
  const [scriptReady, setScriptReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const { t } = useI18n();

  useEffect(() => {
    if (!scriptReady || !clientId || !buttonRef.current || !window.google) {
      return;
    }

    buttonRef.current.innerHTML = '';
    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: async (response) => {
        if (!response.credential) {
          onError(t('auth.googleCredentialError'));
          return;
        }

        setLoading(true);
        onError('');

        try {
          const auth = await apiFetch<AuthResponse>('/auth/google', {
            method: 'POST',
            body: JSON.stringify({ credential: response.credential }),
          });

          saveAuth(auth);
          router.push(auth.user.role === 'ADMIN' ? `${langPrefix}/admin` : `${langPrefix}/profile`);
          router.refresh();
        } catch (err) {
          onError(err instanceof Error ? err.message : t('auth.googleLoginError'));
        } finally {
          setLoading(false);
        }
      },
    });

    window.google.accounts.id.renderButton(buttonRef.current, {
      theme: 'outline',
      size: 'large',
      text: mode === 'register' ? 'signup_with' : 'signin_with',
      width: 280,
    });
  }, [langPrefix, mode, onError, router, scriptReady, t]);

  if (!clientId) {
    return <p className="auth-provider-note">{t('auth.googleNotConfigured')}</p>;
  }

  return (
    <div className="auth-provider">
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onLoad={() => setScriptReady(true)}
        onReady={() => setScriptReady(true)}
      />
      <div className={loading ? 'auth-provider-button is-loading' : 'auth-provider-button'} ref={buttonRef} />
    </div>
  );
}
