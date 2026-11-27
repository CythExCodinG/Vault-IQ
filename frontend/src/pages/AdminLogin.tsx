import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { fetchApi } from '../lib/api';

export default function AdminLogin() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  if (localStorage.getItem('vaultiq_admin_token')) {
    return <Navigate to="/admin" />;
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const data = await fetchApi('/admin/login', {
        method: 'POST',
        body: JSON.stringify({ password }),
      });

      if (data && data.token) {
        localStorage.setItem('vaultiq_admin_token', data.token);
        navigate('/admin');
      } else {
        setError('Invalid admin credentials');
      }
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0a0a0a] text-white relative overflow-hidden">

      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-red-900/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-red-800/10 rounded-full blur-[100px]" />
      </div>

      <div className="w-full max-w-md space-y-6 relative z-10">
        <div className="text-center mb-6">
          <div className="w-14 h-14 mx-auto rounded-xl bg-gradient-to-br from-red-500 to-red-800 flex items-center justify-center mb-4 shadow-[0_0_40px_rgba(239,68,68,0.2)]">
            <span className="material-symbols-outlined text-white text-2xl">admin_panel_settings</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight font-headline-md">VaultIQ Admin</h1>
          <p className="mt-1 text-sm text-[#909096]">
            System Administration Access
          </p>
        </div>

        <div className="rounded-2xl bg-[#131314] border border-white/5 shadow-2xl p-7">
          {error && (
            <div className="mb-5 flex items-center gap-2 rounded-lg bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm text-red-400">
              <span className="material-symbols-outlined text-base">error</span>
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="admin-password" className="block text-xs font-semibold text-[#909096] uppercase tracking-wider mb-1.5">
                Admin Secret Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg bg-[#0a0a0a] border border-white/10 px-4 py-3 text-sm text-white placeholder:text-[#46464c] focus:outline-none focus:ring-1 focus:ring-red-500/40 focus:border-red-500/40 transition-all"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-lg bg-gradient-to-r from-red-600 to-red-800 px-4 py-3 text-sm font-semibold text-white hover:shadow-[0_0_24px_rgba(239,68,68,0.3)] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed mt-2"
            >
              {isSubmitting ? 'Authenticating...' : 'Enter Console'}
            </button>
            <div className="text-center mt-4">
               <a href="/" className="text-xs text-[#909096] hover:text-white transition-colors">Return to standard login</a>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
