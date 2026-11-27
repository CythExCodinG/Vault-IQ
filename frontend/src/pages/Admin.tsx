import React, { useState, useEffect } from 'react';
import { fetchApi } from '../lib/api';
import { useNavigate } from 'react-router-dom';

export default function Admin() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const [stats, setStats] = useState<any>(null);
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const navigate = useNavigate();

  const adminToken = localStorage.getItem('vaultiq_admin_token');

  useEffect(() => {
    async function loadStats() {
      try {
        const data = await fetchApi('/admin/stats', {
          headers: { Authorization: `Bearer ${adminToken}` }
        });
        setStats(data);
      } catch (err) {
        console.error("Failed to load stats", err);
      } finally {
        setIsLoadingStats(false);
      }
    }
    loadStats();
  }, [adminToken]);

  const handleLogout = () => {
    localStorage.removeItem('vaultiq_admin_token');
    navigate('/admin-login');
  };

  const handleCategorize = async () => {
    setIsProcessing(true);
    setError(null);
    setResult(null);

    try {
      const data = await fetchApi('/admin/categorize-transactions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      setResult(data);
    } catch (err: any) {
      setError(err.message || 'Failed to trigger transaction categorization worker.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="font-headline-lg text-headline-lg font-bold text-on-surface mb-2">System Administration</h2>
          <p className="font-body-lg text-on-surface-variant max-w-3xl">
            Platform health, statistics, and background worker controls.
          </p>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-lg border border-red-500/20 transition-colors text-sm font-semibold"
        >
          <span className="material-symbols-outlined text-[18px]">logout</span>
          Exit Console
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-gutter mb-8">
        <div className="glass-panel p-5 rounded-xl border border-white/5 relative overflow-hidden group hover:border-red-500/20 transition-colors bg-red-900/5">
          <p className="text-xs font-semibold text-red-400 uppercase mb-1">Total Users</p>
          <p className="text-2xl font-bold text-white">
            {isLoadingStats ? <span className="animate-pulse">...</span> : stats?.users || 0}
          </p>
        </div>
        <div className="glass-panel p-5 rounded-xl border border-white/5 relative overflow-hidden group hover:border-red-500/20 transition-colors bg-red-900/5">
          <p className="text-xs font-semibold text-red-400 uppercase mb-1">Total Transactions</p>
          <p className="text-2xl font-bold text-white">
            {isLoadingStats ? <span className="animate-pulse">...</span> : stats?.transactions || 0}
          </p>
        </div>
        <div className="glass-panel p-5 rounded-xl border border-white/5 relative overflow-hidden group hover:border-red-500/20 transition-colors bg-red-900/5">
          <p className="text-xs font-semibold text-red-400 uppercase mb-1">Active Goals</p>
          <p className="text-2xl font-bold text-white">
            {isLoadingStats ? <span className="animate-pulse">...</span> : stats?.goals || 0}
          </p>
        </div>
        <div className="glass-panel p-5 rounded-xl border border-white/5 relative overflow-hidden group hover:border-red-500/20 transition-colors bg-red-900/5">
          <p className="text-xs font-semibold text-red-400 uppercase mb-1">System Health</p>
          <p className="text-2xl font-bold text-green-400">
            {isLoadingStats ? <span className="animate-pulse">...</span> : stats?.systemHealth || "Good"}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter">

        <div className="glass-panel p-6 rounded-2xl border border-white/5 relative overflow-hidden group hover:border-white/10 transition-colors">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-xl bg-primary/20 text-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-[24px]">smart_toy</span>
            </div>
            <div>
              <h3 className="font-headline-sm text-on-surface font-semibold">AI Worker Control</h3>
              <p className="text-xs text-on-surface-variant mt-0.5">Categorize pending transactions</p>
            </div>
          </div>

          <p className="text-sm text-on-surface-variant mb-6 leading-relaxed">
            Trigger the backend AI worker to process any uncategorized transactions. The worker will use the default AI model to predict categories for raw transaction data.
          </p>

          <button
            onClick={handleCategorize}
            disabled={isProcessing}
            className="w-full flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-primary to-secondary px-4 py-3 text-sm font-semibold text-[#131314] hover:shadow-[0_0_24px_rgba(195,198,212,0.25)] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isProcessing ? (
              <>
                <span className="w-4 h-4 border-2 border-[#131314]/30 border-t-[#131314] rounded-full animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <span className="material-symbols-outlined text-[18px]">play_arrow</span>
                Run Transaction Categorizer
              </>
            )}
          </button>

          {error && (
            <div className="mt-4 p-3 rounded-lg bg-error/10 border border-error/20 text-error text-sm flex items-start gap-2">
              <span className="material-symbols-outlined text-[18px]">error</span>
              <p>{error}</p>
            </div>
          )}

          {result && (
            <div className="mt-4 p-4 rounded-lg bg-white/5 border border-white/10">
              <div className="flex items-center gap-2 mb-2 text-secondary">
                <span className="material-symbols-outlined text-[18px]">check_circle</span>
                <span className="text-sm font-semibold">Worker Execution Complete</span>
              </div>
              <pre className="text-xs text-on-surface-variant whitespace-pre-wrap font-mono mt-2 overflow-x-auto">
                {JSON.stringify(result, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
