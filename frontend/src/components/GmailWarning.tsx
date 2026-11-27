import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';

export default function GmailWarning() {
  const { isGoogleLinked, linkGoogle } = useAuth();
  const [isDismissed, setIsDismissed] = useState(false);

  if (isGoogleLinked !== false || isDismissed) {
    return null;
  }

  return (
    <div className="relative mb-6 overflow-hidden rounded-xl border border-amber-500/20 bg-gradient-to-r from-amber-500/[0.06] to-orange-500/[0.04] backdrop-blur-xl animate-[slideDown_0.3s_ease-out]">

      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-amber-400/50 to-transparent" />

      <div className="flex items-center gap-4 px-5 py-4">

        <div className="shrink-0 w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
          <span className="material-symbols-outlined text-amber-600 dark:text-amber-400 text-xl">mail_lock</span>
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-amber-900 dark:text-amber-100">
            Gmail transactions won't sync
          </p>
          <p className="text-xs text-amber-800/80 dark:text-amber-200/60 mt-0.5">
            Link your Google account to enable automatic transaction syncing from your email.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            id="btn-link-google"
            onClick={linkGoogle}
            className="flex items-center gap-1.5 rounded-lg bg-amber-500/10 dark:bg-amber-500/15 border border-amber-500/20 dark:border-amber-500/25 px-3.5 py-2 text-xs font-semibold text-amber-800 dark:text-amber-300 hover:bg-amber-500/20 dark:hover:bg-amber-500/25 hover:border-amber-500/30 dark:hover:border-amber-500/40 hover:shadow-[0_0_16px_rgba(245,158,11,0.15)] transition-all duration-300"
          >
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Link Google
          </button>

          <button
            id="btn-dismiss-gmail-warning"
            onClick={() => setIsDismissed(true)}
            className="p-1.5 rounded-lg text-amber-700/50 dark:text-amber-500/50 hover:text-amber-900 dark:hover:text-amber-400 hover:bg-amber-500/10 transition-all"
            aria-label="Dismiss"
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>
      </div>

      <style>{`
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
