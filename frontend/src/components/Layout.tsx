import React from 'react';
import { Outlet, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useStore } from '../store/useStore';
import GmailWarning from './GmailWarning';
import { useTheme } from './ThemeProvider';

export default function Layout() {
  const { user, logout, updateCurrency } = useAuth();
  const { isSidebarOpen, toggleSidebar } = useStore();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();

  const navigation = [
    { name: 'Dashboard', icon: 'dashboard', href: '/dashboard' },
    { name: 'Transactions', icon: 'sync', href: '/dashboard/transactions' },
    { name: 'Predictions', icon: 'query_stats', href: '/dashboard/predictions' },
    { name: 'Goals', icon: 'ads_click', href: '/dashboard/goals' },
  ];

  return (
    <div className="bg-background text-on-surface font-body-md antialiased overflow-x-hidden min-h-screen">

      <nav className={`fixed inset-y-0 left-0 z-50 w-64 transform bg-surface/70 backdrop-blur-2xl border-r border-outline-variant/20 shadow-2xl p-md transition-transform duration-300 ease-in-out md:translate-x-0 flex flex-col ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:flex`}>
        <div className="mb-xl px-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
            <span className="material-symbols-outlined text-on-primary">token</span>
          </div>
          <div>
            <h1 className="font-headline-md text-headline-md font-bold text-on-surface tracking-tight">VaultIQ</h1>
            <p className="font-label-md text-label-md text-on-surface-variant">AI-Native Intelligence</p>
          </div>
        </div>

        <div className="flex-1 flex flex-col gap-2">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`flex items-center gap-4 rounded-lg px-4 py-3 transition-all duration-300 ${isActive
                  ? 'bg-secondary-container text-on-secondary-container shadow-[0_0_20px_rgba(195,198,212,0.1)] scale-95'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-black/5 dark:hover:bg-white/5 hover:backdrop-blur-md'
                  }`}
              >
                <span className="material-symbols-outlined">{item.icon}</span>
                <span className="font-label-md text-label-md">{item.name}</span>
              </Link>
            );
          })}

          <button onClick={logout} className="flex items-center gap-4 text-error/80 hover:text-error px-4 py-3 transition-colors duration-200 hover:bg-error/10 hover:backdrop-blur-md rounded-lg mt-auto">
            <span className="material-symbols-outlined">logout</span>
            <span className="font-label-md text-label-md">Logout</span>
          </button>
        </div>
      </nav>

      <header className="fixed top-0 right-0 left-0 md:left-64 h-20 z-40 bg-surface-dim/60 backdrop-blur-2xl border-b border-outline-variant/20">
        <div className="flex justify-between items-center px-margin-mobile md:px-margin-desktop h-full w-full max-w-container-max mx-auto">
          <div className="flex items-center gap-4 md:hidden">
            <button onClick={toggleSidebar} className="text-on-surface-variant hover:text-primary">
              <span className="material-symbols-outlined">menu</span>
            </button>
          </div>
          <div className="flex items-center gap-4 md:gap-6 ml-auto">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-on-surface-variant hover:text-on-surface transition-all duration-300 flex items-center justify-center hover:scale-105 active:scale-95"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              <span className="material-symbols-outlined text-[20px] transition-transform duration-500 rotate-0 dark:rotate-[360deg]">
                {theme === 'dark' ? 'light_mode' : 'dark_mode'}
              </span>
            </button>

            <div className="flex items-center gap-2 mr-2 md:mr-4 bg-black/5 dark:bg-white/5 px-3 py-1.5 rounded-full border border-black/10 dark:border-white/10">
              <select 
                value={user?.currency || "INR"}
                onChange={(e) => updateCurrency(e.target.value)}
                className="bg-transparent text-on-surface text-sm border-none focus:ring-0 outline-none cursor-pointer appearance-none"
              >
                <option value="INR" className="bg-surface text-on-surface">₹ INR</option>
                <option value="USD" className="bg-surface text-on-surface">$ USD</option>
                <option value="EUR" className="bg-surface text-on-surface">€ EUR</option>
                <option value="GBP" className="bg-surface text-on-surface">£ GBP</option>
              </select>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden sm:block text-right">
                <p className="text-sm font-medium text-on-surface">{user?.name || 'User'}</p>
                <p className="text-xs text-on-surface-variant truncate w-24">{user?.email}</p>
              </div>
              <div className="w-10 h-10 rounded-full overflow-hidden border border-black/10 dark:border-white/10 bg-primary/20 flex items-center justify-center font-bold text-primary">
                {user?.name?.charAt(0) || 'U'}
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="md:ml-64 pt-24 p-margin-mobile md:p-margin-desktop min-h-screen">
        <div className="max-w-container-max mx-auto mt-12 z-10">
          <GmailWarning />
          <Outlet />
        </div>
      </main>
    </div>
  );
}
