import React, { useEffect, useState } from 'react';
import { fetchApi } from '../lib/api';
import { useStore } from '../store/useStore';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useAuth } from '../hooks/useAuth';
import { formatCurrency } from '../lib/utils';
import { useTheme } from '../components/ThemeProvider';

export default function Dashboard() {
  const { user } = useAuth();
  const { theme } = useTheme();
  const { dashboardStats, setDashboardStats } = useStore();
  const [isSyncing, setIsSyncing] = useState(false);
  const [insights, setInsights] = useState<any[]>([]);
  const [isEditingIncome, setIsEditingIncome] = useState(false);
  const [incomeInput, setIncomeInput] = useState('');

  useEffect(() => {
    async function loadData() {
      try {
        const stats = await fetchApi('/dashboard/stats');
        setDashboardStats(stats);
        setIncomeInput(stats.monthlyIncome?.toString() || '0');

        const insightsData = await fetchApi('/insights/financial');
        setInsights(insightsData);
      } catch (error) {
        console.error("Failed to load dashboard data:", error);
      }
    }
    loadData();
  }, [setDashboardStats]);

  const handleSync = async () => {
    setIsSyncing(true);
    try {
      const result = await fetchApi('/sync', { method: 'POST' });
      alert(result?.message || 'Sync completed!');
      const stats = await fetchApi('/dashboard/stats');
      setDashboardStats(stats);
    } catch (error) {
      console.error("Sync failed", error);
      alert("Sync failed: " + (error as Error).message);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleUpdateIncome = async () => {
    try {
      await fetchApi('/user/income', {
        method: 'PUT',
        body: JSON.stringify({ monthlyIncome: incomeInput })
      });
      setIsEditingIncome(false);
      const stats = await fetchApi('/dashboard/stats');
      setDashboardStats(stats);
    } catch (error) {
      console.error("Failed to update income:", error);
      alert("Failed to update income");
    }
  };

  const [timeRange, setTimeRange] = useState<'1W' | '1M' | '1Y'>('1W');

  const chartData = timeRange === '1W'
    ? (dashboardStats?.dailySpend?.length ? dashboardStats.dailySpend : [{ name: 'Mon', spend: 0 }, { name: 'Tue', spend: 0 }, { name: 'Wed', spend: 0 }, { name: 'Thu', spend: 0 }, { name: 'Fri', spend: 0 }, { name: 'Sat', spend: 0 }, { name: 'Sun', spend: 0 }])
    : timeRange === '1M'
      ? (dashboardStats?.monthlySpend?.length ? dashboardStats.monthlySpend : [{ name: 'Jan', spend: 0 }])
      : (dashboardStats?.yearlySpend?.length ? dashboardStats.yearlySpend : [{ name: '2026', spend: 0 }]);

  const donutData = dashboardStats?.categorySpend
    ? Object.entries(dashboardStats.categorySpend).map(([name, value]) => ({ name, value: Number(value) }))
    : [
      { name: 'OTHER', value: 1 }
    ];

  const COLORS = [
    '#A3E635',
    '#38BDF8',
    '#F472B6',
    '#FBBF24',
    '#818CF8',
    '#34D399',
    '#FB923C',
    '#C084FC',
    '#F87171',
    '#c3c6d4',
  ];

  return (
    <>

      <div className="mb-lg flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h2 className="font-headline-xl text-headline-xl text-on-surface mb-2">Overview</h2>
          <p className="font-body-lg text-body-lg text-on-surface-variant">Here is your financial intelligence summary for this week.</p>
        </div>
        <div className="flex gap-4">
          <button
            onClick={handleSync}
            disabled={isSyncing}
            className="px-4 py-2 rounded-lg bg-transparent border border-white/10 hover:border-white/20 text-on-surface font-label-md text-label-md transition-all flex items-center gap-2"
          >
            <span className={`material-symbols-outlined text-[18px] ${isSyncing ? 'animate-spin' : ''}`}>sync</span>
            {isSyncing ? 'Syncing...' : 'Sync Gmail'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter">

        <div className="col-span-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-gutter">

          <div className="glass-panel rounded-xl p-5 relative overflow-hidden group hover:border-white/20 transition-colors">
            <p className="font-label-md text-on-surface-variant mb-2">Monthly Income</p>
            {isEditingIncome ? (
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={incomeInput}
                  onChange={e => setIncomeInput(e.target.value)}
                  className="bg-transparent border-b border-primary text-on-surface w-20 outline-none focus:border-b-2"
                  autoFocus
                />
                <button onClick={handleUpdateIncome} className="text-primary hover:text-primary/80"><span className="material-symbols-outlined text-sm">check</span></button>
                <button onClick={() => setIsEditingIncome(false)} className="text-error hover:text-error/80"><span className="material-symbols-outlined text-sm">close</span></button>
              </div>
            ) : (
              <div className="flex items-center gap-2 group/edit cursor-pointer" onClick={() => setIsEditingIncome(true)}>
                <h3 className="font-headline-lg text-on-surface">{formatCurrency(dashboardStats?.monthlyIncome || 0, user?.currency)}</h3>
                <span className="material-symbols-outlined text-[16px] text-on-surface-variant opacity-0 group-hover/edit:opacity-100 transition-opacity">edit</span>
              </div>
            )}
          </div>

          <div className="glass-panel rounded-xl p-5 relative overflow-hidden group hover:border-white/20 transition-colors">
            <p className="font-label-md text-on-surface-variant mb-2">Total Expenses</p>
            <h3 className="font-headline-lg text-on-surface mb-2">{formatCurrency(dashboardStats?.totalSpend || 0, user?.currency)}</h3>
          </div>

          <div className="glass-panel rounded-xl p-5 relative overflow-hidden group hover:border-white/20 transition-colors">
            <p className="font-label-md text-on-surface-variant mb-2">Remaining Balance</p>
            <h3 className="font-headline-lg text-primary mb-2">{formatCurrency((dashboardStats?.monthlyIncome || 0) - (dashboardStats?.totalSpend || 0), user?.currency)}</h3>
            <div className="w-full bg-surface-container-highest h-1 rounded-full overflow-hidden">
              <div className="bg-primary h-full transition-all" style={{ width: `${Math.min(100, Math.max(0, ((dashboardStats?.monthlyIncome || 0) - (dashboardStats?.totalSpend || 0)) / (dashboardStats?.monthlyIncome || 1) * 100))}%` }}></div>
            </div>
          </div>

          <div className="glass-panel rounded-xl p-5 relative overflow-hidden group hover:border-white/20 transition-colors">
            <p className="font-label-md text-on-surface-variant mb-2">Total Savings</p>
            <h3 className="font-headline-lg text-secondary mb-2">{formatCurrency(dashboardStats?.totalSavings || 0, user?.currency)}</h3>
          </div>

          <div className="glass-panel rounded-xl p-5 relative overflow-hidden group hover:border-white/20 transition-colors">
            <p className="font-label-md text-on-surface-variant mb-2">Active Goals</p>
            <h3 className="font-headline-lg text-on-surface mb-2">{dashboardStats?.activeGoalsCount || '0'}</h3>
          </div>
        </div>

        <div className="col-span-12 xl:col-span-8 glass-panel rounded-xl p-6 flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="font-headline-md text-headline-md text-on-surface">Spending Analysis</h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant">AI-normalized cash flow across all connected accounts.</p>
            </div>
            <div className="flex gap-2 bg-surface-container-highest p-1 rounded-lg">
              <button onClick={() => setTimeRange('1W')} className={`px-3 py-1 rounded font-label-md text-label-md transition-colors ${timeRange === '1W' ? 'bg-background dark:bg-white/10 text-on-surface shadow-sm' : 'text-on-surface-variant hover:text-on-surface'}`}>1W</button>
              <button onClick={() => setTimeRange('1M')} className={`px-3 py-1 rounded font-label-md text-label-md transition-colors ${timeRange === '1M' ? 'bg-background dark:bg-white/10 text-on-surface shadow-sm' : 'text-on-surface-variant hover:text-on-surface'}`}>1M</button>
              <button onClick={() => setTimeRange('1Y')} className={`px-3 py-1 rounded font-label-md text-label-md transition-colors ${timeRange === '1Y' ? 'bg-background dark:bg-white/10 text-on-surface shadow-sm' : 'text-on-surface-variant hover:text-on-surface'}`}>1Y</button>
            </div>
          </div>
          <div className="flex-1 w-full h-[300px] mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#c3c6d4" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#c3c6d4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#909096" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#909096" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: theme === 'dark' ? '#1c1b1c' : '#ffffff',
                    border: theme === 'dark' ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.1)',
                    borderRadius: '8px',
                    color: theme === 'dark' ? '#e5e2e2' : '#0f172a'
                  }}
                  itemStyle={{ color: theme === 'dark' ? '#e5e2e2' : '#0f172a' }}
                />
                <Area type="monotone" dataKey="spend" stroke="#c3c6d4" strokeWidth={2} fillOpacity={1} fill="url(#colorSpend)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="col-span-12 xl:col-span-4 flex flex-col gap-gutter">
          <div className="glass-panel rounded-xl p-6 flex-1 flex flex-col">
            <h3 className="font-headline-md text-headline-md text-on-surface mb-2">Expense Categories</h3>
            <div className="flex-1 flex items-center justify-center relative min-h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={donutData}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {donutData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: theme === 'dark' ? '#1c1b1c' : '#ffffff',
                      border: theme === 'dark' ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.1)',
                      borderRadius: '8px',
                      color: theme === 'dark' ? '#e5e2e2' : '#0f172a'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="font-headline-lg text-headline-lg text-on-surface">{donutData.length}</span>
                <span className="font-label-md text-label-md text-on-surface-variant">Categories</span>
              </div>
            </div>
            <div className="flex flex-col gap-3 mt-4">
              {donutData.map((item, index) => {
                const totalDonutValue = donutData.reduce((sum, d) => sum + d.value, 0);
                const percentage = totalDonutValue > 0 ? Math.round((item.value / totalDonutValue) * 100) : 0;
                return (
                  <div key={item.name} className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                      <span className="font-body-sm text-body-sm text-on-surface">{item.name}</span>
                    </div>
                    <span className="font-label-md text-label-md text-on-surface">{percentage}%</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="col-span-12">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-headline-md text-headline-md text-on-surface flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">bolt</span>
              AI Intelligence Feed
            </h3>
            <button
              onClick={async () => {
                setInsights([]);
                const insightsData = await fetchApi('/insights/financial?refresh=true');
                setInsights(insightsData);
              }}
              className="text-on-surface-variant hover:text-primary transition-colors flex items-center gap-1 text-sm font-medium"
            >
              <span className="material-symbols-outlined text-[16px]">refresh</span>
              Retry AI
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
            {insights.length > 0 ? insights.map((insight, idx) => (
              <div key={idx} className={`glass-panel rounded-xl p-5 border-l-2 ${insight.type === 'WARNING' ? 'border-l-error bg-gradient-to-r from-error-container/10 to-transparent' : insight.type === 'SUCCESS' ? 'border-l-primary bg-gradient-to-r from-primary-container/30 to-transparent' : 'border-l-secondary bg-gradient-to-r from-secondary-container/20 to-transparent'}`}>
                <div className="flex justify-between items-start mb-3">
                  <div className={`p-2 rounded-lg ${insight.type === 'WARNING' ? 'bg-error-container/20 text-error' : insight.type === 'SUCCESS' ? 'bg-primary-container text-primary' : 'bg-secondary-container/30 text-secondary'}`}>
                    <span className="material-symbols-outlined text-[20px]">{insight.icon || 'tips_and_updates'}</span>
                  </div>
                  <span className="font-label-md text-label-md text-on-surface-variant text-[10px]">JUST NOW</span>
                </div>
                <h4 className="font-headline-md text-[16px] text-on-surface mb-2">{insight.type === 'WARNING' ? 'Attention Required' : 'Financial Insight'}</h4>
                <p className="font-body-sm text-body-sm text-on-surface-variant">{insight.message}</p>
              </div>
            )) : (
              <div className="col-span-3 glass-panel rounded-xl p-10 text-center flex flex-col items-center justify-center">
                <span className="material-symbols-outlined animate-spin text-primary mb-2">memory</span>
                <p className="text-on-surface-variant">Generating personalized financial insights...</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </>
  );
}
