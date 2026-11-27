import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { Navigate } from 'react-router-dom';
import { useTheme } from '../components/ThemeProvider';

type AuthTab = 'signin' | 'register';

export default function Login() {
  const { login, loginWithCredentials, register, user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<AuthTab>('signin');

  const [signInEmail, setSignInEmail] = useState('');
  const [signInPassword, setSignInPassword] = useState('');

  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');

  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (user) {
    return <Navigate to="/dashboard" />;
  }

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    const result = await loginWithCredentials(signInEmail, signInPassword);
    if (!result.ok) {
      setError(result.error || 'Invalid email or password');
    }
    setIsSubmitting(false);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (regPassword !== regConfirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (regPassword.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setIsSubmitting(true);
    const result = await register(regName, regEmail, regPassword);
    if (!result.ok) {
      setError(result.error || 'Registration failed');
    }
    setIsSubmitting(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background text-on-surface relative overflow-hidden">

      {/* Theme Toggle Button */}
      <div className="absolute top-6 right-6 z-50">
        <button
          id="btn-login-theme-toggle"
          onClick={toggleTheme}
          className="p-2.5 rounded-full bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-on-surface-variant hover:text-on-surface transition-all duration-300 flex items-center justify-center hover:scale-105 active:scale-95"
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          <span className="material-symbols-outlined text-[20px] transition-transform duration-500 rotate-0 dark:rotate-[360deg]">
            {theme === 'dark' ? 'light_mode' : 'dark_mode'}
          </span>
        </button>
      </div>

      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-secondary/10 rounded-full blur-[100px]" />
      </div>

      <div className="w-full max-w-md space-y-6 relative z-10">

        <div className="text-center mb-2">
          <div className="w-14 h-14 mx-auto rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center mb-4 shadow-[0_0_40px_rgba(195,198,212,0.2)]">
            <span className="material-symbols-outlined text-primary-foreground text-2xl">token</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight font-headline-md text-on-surface">VaultIQ</h1>
          <p className="mt-1 text-sm text-on-surface-variant">
            AI-Native Financial Intelligence
          </p>
        </div>

        <div className="rounded-2xl bg-surface-container border border-outline-variant/30 shadow-2xl overflow-hidden">

          <div className="flex border-b border-outline-variant/20">
            <button
              id="tab-signin"
              onClick={() => { setActiveTab('signin'); setError(''); }}
              className={`flex-1 py-3.5 text-sm font-semibold tracking-wide transition-all duration-300 relative ${
                activeTab === 'signin'
                  ? 'text-primary'
                  : 'text-on-surface-variant/70 hover:text-on-surface'
              }`}
            >
              Sign In
              {activeTab === 'signin' && (
                <span className="absolute bottom-0 left-1/4 right-1/4 h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent" />
              )}
            </button>
            <button
              id="tab-register"
              onClick={() => { setActiveTab('register'); setError(''); }}
              className={`flex-1 py-3.5 text-sm font-semibold tracking-wide transition-all duration-300 relative ${
                activeTab === 'register'
                  ? 'text-primary'
                  : 'text-on-surface-variant/70 hover:text-on-surface'
              }`}
            >
              Create Account
              {activeTab === 'register' && (
                <span className="absolute bottom-0 left-1/4 right-1/4 h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent" />
              )}
            </button>
          </div>

          <div className="p-7">

            {error && (
              <div className="mb-5 flex items-center gap-2 rounded-lg bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm text-red-400 animate-[fadeIn_0.2s_ease-out]">
                <span className="material-symbols-outlined text-base">error</span>
                {error}
              </div>
            )}

            {activeTab === 'signin' && (
              <form onSubmit={handleSignIn} className="space-y-4">
                <div>
                  <label htmlFor="signin-email" className="block text-xs font-semibold text-[#909096] uppercase tracking-wider mb-1.5">
                    Email
                  </label>
                  <input
                    id="signin-email"
                    type="email"
                    required
                    value={signInEmail}
                    onChange={(e) => setSignInEmail(e.target.value)}
                    className="w-full rounded-lg bg-background border border-outline-variant/30 px-4 py-3 text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:ring-1 focus:ring-primary/40 focus:border-primary/40 transition-all"
                    placeholder="you@example.com"
                  />
                </div>
                <div>
                  <label htmlFor="signin-password" className="block text-xs font-semibold text-[#909096] uppercase tracking-wider mb-1.5">
                    Password
                  </label>
                  <input
                    id="signin-password"
                    type="password"
                    required
                    value={signInPassword}
                    onChange={(e) => setSignInPassword(e.target.value)}
                    className="w-full rounded-lg bg-background border border-outline-variant/30 px-4 py-3 text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:ring-1 focus:ring-primary/40 focus:border-primary/40 transition-all"
                    placeholder="••••••••"
                  />
                </div>

                <button
                  id="btn-signin"
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full rounded-lg bg-gradient-to-r from-primary to-secondary px-4 py-3 text-sm font-bold text-primary-foreground hover:shadow-[0_0_24px_rgba(195,198,212,0.25)] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                      Signing in...
                    </span>
                  ) : 'Sign In'}
                </button>

                <div className="flex items-center gap-3 py-1">
                  <div className="flex-1 h-px bg-outline-variant/20" />
                  <span className="text-xs text-on-surface-variant/70 uppercase tracking-wider">or continue with</span>
                  <div className="flex-1 h-px bg-outline-variant/20" />
                </div>

                <button
                  id="btn-google-signin"
                  type="button"
                  onClick={login}
                  className="w-full flex items-center justify-center gap-3 rounded-lg bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 px-4 py-3 text-sm font-medium text-on-surface hover:bg-black/10 dark:hover:bg-white/10 transition-all duration-300"
                >
                  <svg viewBox="0 0 24 24" className="w-5 h-5" xmlns="http://www.w3.org/2000/svg">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                  </svg>
                  Sign in with Google
                </button>
              </form>
            )}

            {activeTab === 'register' && (
              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label htmlFor="reg-name" className="block text-xs font-semibold text-[#909096] uppercase tracking-wider mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    className="w-full rounded-lg bg-background border border-outline-variant/30 px-4 py-3 text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:ring-1 focus:ring-primary/40 focus:border-primary/40 transition-all"
                    placeholder="John Doe"
                  />
                </div>
                <div>
                  <label htmlFor="reg-email" className="block text-xs font-semibold text-[#909096] uppercase tracking-wider mb-1.5">
                    Email
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    className="w-full rounded-lg bg-background border border-outline-variant/30 px-4 py-3 text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:ring-1 focus:ring-primary/40 focus:border-primary/40 transition-all"
                    placeholder="you@example.com"
                  />
                </div>
                <div>
                  <label htmlFor="reg-password" className="block text-xs font-semibold text-[#909096] uppercase tracking-wider mb-1.5">
                    Password
                  </label>
                  <input
                    id="reg-password"
                    type="password"
                    required
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="w-full rounded-lg bg-background border border-outline-variant/30 px-4 py-3 text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:ring-1 focus:ring-primary/40 focus:border-primary/40 transition-all"
                    placeholder="Min. 6 characters"
                  />
                </div>
                <div>
                  <label htmlFor="reg-confirm-password" className="block text-xs font-semibold text-[#909096] uppercase tracking-wider mb-1.5">
                    Confirm Password
                  </label>
                  <input
                    id="reg-confirm-password"
                    type="password"
                    required
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                    className="w-full rounded-lg bg-background border border-outline-variant/30 px-4 py-3 text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:ring-1 focus:ring-primary/40 focus:border-primary/40 transition-all"
                    placeholder="••••••••"
                  />
                </div>

                <button
                  id="btn-register"
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full rounded-lg bg-gradient-to-r from-primary to-secondary px-4 py-3 text-sm font-bold text-primary-foreground hover:shadow-[0_0_24px_rgba(195,198,212,0.25)] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                      Creating account...
                    </span>
                  ) : 'Create Account'}
                </button>

                <div className="flex items-start gap-2.5 rounded-lg bg-amber-500/[0.07] border border-amber-500/20 px-4 py-3 mt-2">
                  <span className="material-symbols-outlined text-amber-600 dark:text-amber-400 text-base mt-0.5 shrink-0">info</span>
                  <p className="text-xs text-amber-900/90 dark:text-amber-200/80 leading-relaxed">
                    Gmail transaction syncing requires a linked Google account. You can link it later from the dashboard.
                  </p>
                </div>
              </form>
            )}
          </div>
        </div>

        <p className="text-center text-xs text-on-surface-variant/60">
          By continuing, you agree to VaultIQ's Terms of Service
        </p>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-4px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
