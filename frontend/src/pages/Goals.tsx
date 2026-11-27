import React, { useEffect, useState } from 'react';
import { fetchApi } from '../lib/api';
import { useAuth } from '../hooks/useAuth';
import { formatCurrency } from '../lib/utils';

type Goal = {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string | null;
  category: string;
  priority: string;
  status: string;
  progress?: number;
  predictedCompletionDate?: string;
  requiredMonthlySaving?: number;
  isPossibleToHitDeadline?: boolean;
};

type GoalIntelligence = {
  insights: string;
  delayingFactors: string[];
  strategies: string[];
  emiPlans?: string[];
  executionTimeMs: number;
  modelUsed: string;
};

const CATEGORIES = [
  { value: 'EMERGENCY', label: 'Emergency Fund', icon: 'medical_services' },
  { value: 'VACATION', label: 'Vacation', icon: 'flight_takeoff' },
  { value: 'HOME', label: 'Home', icon: 'home' },
  { value: 'VEHICLE', label: 'Vehicle', icon: 'directions_car' },
  { value: 'GADGETS', label: 'Gadgets', icon: 'devices' },
  { value: 'OTHER', label: 'Other', icon: 'savings' }
];

const PRIORITIES = ['HIGH', 'MEDIUM', 'LOW'];

export default function Goals() {
  const { user } = useAuth();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [overview, setOverview] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [monthlyIncome, setMonthlyIncome] = useState<number | null>(null);
  const [incomeInput, setIncomeInput] = useState('');

  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [deadline, setDeadline] = useState('');
  const [category, setCategory] = useState('OTHER');
  const [priority, setPriority] = useState('MEDIUM');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [activeActionGoal, setActiveActionGoal] = useState<Goal | null>(null);
  const [actionType, setActionType] = useState<'ADD_MONEY' | 'EDIT' | null>(null);
  const [actionAmount, setActionAmount] = useState('');
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);

  const [analyzedGoal, setAnalyzedGoal] = useState<Goal | null>(null);
  const [intelligence, setIntelligence] = useState<GoalIntelligence | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const renderAIItem = (item: any) => {
    if (typeof item === 'string') return item;
    if (typeof item !== 'object' || item === null) return String(item);
    
    if (item.description) return item.description;
    if (item.factor) return item.factor;
    if (item.strategy) return item.strategy;
    
    if (item.name && item.amount) return `${item.name}: ${item.amount}`;
    if (item.name && item.targetReduction) return `Reduce ${item.name} spending by ${item.targetReduction}`;
    
    return Object.entries(item).map(([k, v]) => `${k}: ${v}`).join(' | ');
  };

  const loadData = async () => {
    try {
      const overviewData = await fetchApi('/goals/overview');
      setOverview(overviewData);
      setGoals(overviewData.goals);
      setMonthlyIncome(overviewData.income);
      if (overviewData.income) {
        setIncomeInput(overviewData.income.toString());
      }
    } catch (error) {
      console.error("Failed to load goals overview:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleUpdateIncome = async () => {
    try {
      await fetchApi('/user/income', {
        method: 'PUT',
        body: JSON.stringify({ monthlyIncome: parseFloat(incomeInput) })
      });
      setMonthlyIncome(parseFloat(incomeInput));
    } catch (error) {
      alert("Failed to update income");
    }
  };

  const handleGenerateStrategy = async () => {
    setAnalyzedGoal({ name: 'Global Financial Strategy' } as Goal);
    setIntelligence(null);
    setIsAnalyzing(true);
    try {
      const data = await fetchApi(`/goals/strategy`);
      setIntelligence(data);
    } catch (error) {
      alert("Failed to generate AI intelligence. Please try again.");
      setAnalyzedGoal(null);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAddGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await fetchApi('/goals', {
        method: 'POST',
        body: JSON.stringify({ name, targetAmount, deadline: deadline || null, category, priority }),
      });
      setShowForm(false);
      resetForm();
      loadData();
    } catch (error) {
      alert("Failed to add goal");
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setName('');
    setTargetAmount('');
    setDeadline('');
    setCategory('OTHER');
    setPriority('MEDIUM');
  };

  const handleActionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeActionGoal) return;
    setIsSubmitting(true);
    
    try {
      if (actionType === 'ADD_MONEY') {
        const newAmount = activeActionGoal.currentAmount + parseFloat(actionAmount);
        await fetchApi(`/goals/${activeActionGoal.id}`, {
          method: 'PUT',
          body: JSON.stringify({ currentAmount: newAmount }),
        });
      } else if (actionType === 'EDIT') {
        await fetchApi(`/goals/${activeActionGoal.id}`, {
          method: 'PUT',
          body: JSON.stringify({ name, targetAmount, deadline: deadline || null, category, priority }),
        });
      }
      setActiveActionGoal(null);
      setActionType(null);
      setActionAmount('');
      loadData();
    } catch (error) {
      alert("Action failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this goal?")) {
      await fetchApi(`/goals/${id}`, { method: 'DELETE' });
      loadData();
    }
  };

  const handleMarkCompleted = async (goal: Goal) => {
    await fetchApi(`/goals/${goal.id}`, {
      method: 'PUT',
      body: JSON.stringify({ status: 'COMPLETED' }),
    });
    loadData();
  };

  return (
    <div className="flex flex-col gap-6 relative" onClick={() => setOpenDropdownId(null)}>

      {!isLoading && (!monthlyIncome || monthlyIncome === 0) && (
        <div className="bg-gradient-to-r from-primary-container/20 to-transparent border border-primary/20 rounded-xl p-4 flex flex-col sm:flex-row items-center gap-4 justify-between animate-in slide-in-from-top-2">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-primary text-3xl">account_balance_wallet</span>
            <div>
              <h4 className="text-on-surface font-semibold text-sm">Unlock AI Predictions</h4>
              <p className="text-on-surface-variant text-xs">Enter your monthly income to get accurate goal completion predictions and saving strategies.</p>
            </div>
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            <input 
              type="number" 
              value={incomeInput} 
              onChange={e => setIncomeInput(e.target.value)} 
              placeholder={`Monthly Income (${user?.currency || 'INR'})`} 
              className="bg-surface-container border border-outline-variant/30 rounded-lg px-3 py-1.5 text-sm text-on-surface focus:ring-1 focus:ring-primary/50 flex-1 sm:w-32"
            />
            <button onClick={handleUpdateIncome} className="bg-primary text-primary-foreground px-4 py-1.5 rounded-lg text-sm font-semibold hover:shadow-[0_0_15px_rgba(195,198,212,0.3)] transition-all">Save</button>
          </div>
        </div>
      )}

      {!isLoading && overview && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter">
          <div className="glass-panel p-5 rounded-xl border border-white/5 relative overflow-hidden group hover:border-white/20 transition-colors">
            <p className="text-xs font-semibold text-on-surface-variant uppercase mb-1">Monthly Income</p>
            <p className="text-xl font-bold text-on-surface">{formatCurrency(overview.income, user?.currency)}</p>
          </div>
          <div className="glass-panel p-5 rounded-xl border border-white/5 relative overflow-hidden group hover:border-white/20 transition-colors">
            <p className="text-xs font-semibold text-on-surface-variant uppercase mb-1">Total Expenses</p>
            <p className="text-xl font-bold text-on-surface">{formatCurrency(overview.expenses, user?.currency)}</p>
          </div>
          <div className="glass-panel p-5 rounded-xl border border-white/5 relative overflow-hidden group hover:border-white/20 transition-colors">
            <p className="text-xs font-semibold text-on-surface-variant uppercase mb-1">Remaining Balance</p>
            <p className="text-xl font-bold text-primary">{formatCurrency(overview.remaining, user?.currency)}</p>
          </div>
          <div className="glass-panel p-5 rounded-xl border border-white/5 relative overflow-hidden group hover:border-white/20 transition-colors">
            <p className="text-xs font-semibold text-on-surface-variant uppercase mb-1 flex items-center gap-1"><span className="material-symbols-outlined text-[14px] text-secondary">auto_awesome</span> Suggested Savings</p>
            <p className="text-xl font-bold text-secondary">{formatCurrency(overview.suggestedSavings, user?.currency)}</p>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 mt-2">
        <div>
          <h2 className="font-headline-xl text-headline-xl text-on-surface mb-2">Savings Goals</h2>
          <p className="font-body-lg text-body-lg text-on-surface-variant">Intelligent planning to achieve your financial milestones.</p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={handleGenerateStrategy}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-primary/30 bg-primary/5 text-primary hover:bg-primary/10 transition-colors font-label-md text-label-md"
          >
            <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
            Generate Global Strategy
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); setShowForm(!showForm); resetForm(); setActiveActionGoal(null); }}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-primary to-secondary text-white font-bold text-label-md hover:shadow-[0_0_15px_rgba(195,198,212,0.2)] transition-all"
          >
            <span className="material-symbols-outlined text-[18px]">{showForm ? 'close' : 'add'}</span>
            {showForm ? 'Cancel' : 'Create Goal'}
          </button>
        </div>
      </div>

      {(showForm || actionType === 'EDIT') && (
        <div className="glass-panel rounded-xl p-6 animate-in slide-in-from-top-4" onClick={e => e.stopPropagation()}>
          <h3 className="font-headline-md text-on-surface mb-4">{actionType === 'EDIT' ? 'Edit Goal' : 'Create New Goal'}</h3>
          <form onSubmit={actionType === 'EDIT' ? handleActionSubmit : handleAddGoal} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-end">
            <div>
              <label className="block text-xs font-semibold text-[#909096] uppercase mb-1.5">Goal Name</label>
              <input type="text" required value={name} onChange={e => setName(e.target.value)} className="w-full rounded-lg bg-surface-container border border-outline-variant/30 px-4 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary/40 focus:border-primary/40 transition-all" placeholder="e.g. Vacation Fund" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#909096] uppercase mb-1.5">Target Amount ({user?.currency || 'INR'})</label>
              <input type="number" step="0.01" required value={targetAmount} onChange={e => setTargetAmount(e.target.value)} className="w-full rounded-lg bg-surface-container border border-outline-variant/30 px-4 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary/40 focus:border-primary/40 transition-all" placeholder="0.00" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#909096] uppercase mb-1.5">Target Date</label>
              <input type="date" value={deadline} onChange={e => setDeadline(e.target.value)} className="w-full rounded-lg bg-surface-container border border-outline-variant/30 px-4 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary/40 focus:border-primary/40 transition-all" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#909096] uppercase mb-1.5">Category</label>
              <select value={category} onChange={e => setCategory(e.target.value)} className="w-full rounded-lg bg-surface-container border border-outline-variant/30 px-4 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary/40">
                {CATEGORIES.map(c => <option key={c.value} value={c.value} className="bg-surface text-on-surface">{c.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#909096] uppercase mb-1.5">Priority</label>
              <select value={priority} onChange={e => setPriority(e.target.value)} className="w-full rounded-lg bg-surface-container border border-outline-variant/30 px-4 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary/40">
                {PRIORITIES.map(p => <option key={p} value={p} className="bg-surface text-on-surface">{p}</option>)}
              </select>
            </div>
            <div className="flex flex-col justify-end">
              <div className="flex gap-2">
                {actionType === 'EDIT' && (
                  <button type="button" onClick={() => { setActiveActionGoal(null); setActionType(null); resetForm(); }} className="flex-1 rounded-lg border border-outline-variant/20 px-4 py-2.5 text-sm font-semibold text-on-surface hover:bg-black/5 dark:hover:bg-white/5 transition-all h-[42px]">
                    Cancel
                  </button>
                )}
                <button type="submit" disabled={isSubmitting} className="flex-1 rounded-lg bg-gradient-to-r from-primary to-secondary px-4 py-2.5 text-sm font-bold text-white hover:shadow-[0_0_24px_rgba(195,198,212,0.25)] transition-all duration-300 disabled:opacity-50 h-[42px]">
                  {isSubmitting ? 'Saving...' : 'Save Goal'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {actionType === 'ADD_MONEY' && activeActionGoal && (
        <div className="glass-panel rounded-xl p-6 animate-in slide-in-from-top-4" onClick={e => e.stopPropagation()}>
          <h3 className="font-headline-md text-on-surface mb-4">Add Money to {activeActionGoal.name}</h3>
          <form onSubmit={handleActionSubmit} className="flex gap-4 items-end">
            <div className="flex-1">
              <label className="block text-xs font-semibold text-[#909096] uppercase mb-1.5">Amount ({user?.currency || 'INR'})</label>
              <input type="number" step="0.01" required value={actionAmount} onChange={e => setActionAmount(e.target.value)} className="w-full rounded-lg bg-surface-container border border-outline-variant/30 px-4 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary/40 focus:border-primary/40 transition-all" placeholder="0.00" />
            </div>
            <button type="button" onClick={() => { setActiveActionGoal(null); setActionType(null); }} className="rounded-lg border border-outline-variant/20 px-6 py-2.5 text-sm font-semibold text-on-surface hover:bg-black/5 dark:hover:bg-white/5 transition-all h-[42px]">
              Cancel
            </button>
            <button type="submit" disabled={isSubmitting} className="rounded-lg bg-secondary px-6 py-2.5 text-sm font-semibold text-secondary-foreground hover:shadow-[0_0_24px_rgba(195,198,212,0.25)] transition-all duration-300 disabled:opacity-50 h-[42px]">
              {isSubmitting ? 'Adding...' : 'Add Funds'}
            </button>
          </form>
        </div>
      )}

      {isLoading ? (
        <div className="flex justify-center py-10">
          <span className="material-symbols-outlined animate-spin text-primary text-4xl">sync</span>
        </div>
      ) : goals.length === 0 ? (
        <div className="glass-panel rounded-xl p-16 flex flex-col items-center justify-center text-center animate-in fade-in duration-500">
          <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mb-6">
            <span className="material-symbols-outlined text-6xl text-primary">rocket_launch</span>
          </div>
          <h3 className="font-headline-lg text-on-surface mb-2">No Goals Set Yet</h3>
          <p className="text-on-surface-variant max-w-md mb-8">Setting goals is the first step in turning the invisible into the visible. Start tracking your financial milestones today.</p>
          <button
            onClick={(e) => { e.stopPropagation(); setShowForm(true); resetForm(); }}
            className="px-6 py-3 rounded-lg bg-primary text-[#131314] font-semibold text-sm hover:shadow-[0_0_20px_rgba(195,198,212,0.3)] transition-all"
          >
            Create Your First Goal
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">
          {goals.map((goal) => {
            const progress = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100)) || 0;
            const catInfo = CATEGORIES.find(c => c.value === goal.category) || CATEGORIES[5];
            const remaining = goal.targetAmount - goal.currentAmount;
            
            let statusColor = "text-primary border-primary bg-primary/10";
            if (goal.status === 'COMPLETED') statusColor = "text-secondary border-secondary bg-secondary/10";
            else if (goal.status === 'DELAYED') statusColor = "text-error border-error bg-error/10";

            return (
              <div key={goal.id} className={`glass-panel rounded-xl p-6 flex flex-col relative overflow-visible group hover:border-outline-variant/40 transition-colors ${goal.status === 'COMPLETED' ? 'opacity-70' : ''}`}>
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center text-on-surface-variant">
                      <span className="material-symbols-outlined">{catInfo.icon}</span>
                    </div>
                    <div>
                      <h4 className="font-headline-md text-on-surface truncate max-w-[140px]">{goal.name}</h4>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold border uppercase tracking-wider ${statusColor}`}>
                        {goal.status.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                  <div className="relative">
                    <button 
                      onClick={(e) => { e.stopPropagation(); setOpenDropdownId(openDropdownId === goal.id ? null : goal.id); }}
                      className="text-on-surface-variant hover:text-on-surface p-1"
                    >
                      <span className="material-symbols-outlined">more_vert</span>
                    </button>
                    {openDropdownId === goal.id && (
                      <div className="absolute right-0 top-8 w-40 glass-panel rounded-lg shadow-2xl z-50 border border-outline-variant/20 overflow-hidden text-sm">
                        {goal.status !== 'COMPLETED' && (
                          <button onClick={(e) => { e.stopPropagation(); setActiveActionGoal(goal); setActionType('ADD_MONEY'); setOpenDropdownId(null); setShowForm(false); }} className="w-full text-left px-4 py-2 hover:bg-black/5 dark:hover:bg-white/5 flex items-center gap-2">
                            <span className="material-symbols-outlined text-[16px] text-secondary">add_circle</span> Add Money
                          </button>
                        )}
                        <button onClick={(e) => { e.stopPropagation(); setActiveActionGoal(goal); setActionType('EDIT'); setName(goal.name); setTargetAmount(goal.targetAmount.toString()); setDeadline(goal.deadline ? goal.deadline.split('T')[0] : ''); setCategory(goal.category); setPriority(goal.priority); setOpenDropdownId(null); setShowForm(false); }} className="w-full text-left px-4 py-2 hover:bg-black/5 dark:hover:bg-white/5 flex items-center gap-2">
                          <span className="material-symbols-outlined text-[16px]">edit</span> Edit Goal
                        </button>
                        {goal.status !== 'COMPLETED' && (
                          <button onClick={(e) => { e.stopPropagation(); handleMarkCompleted(goal); setOpenDropdownId(null); }} className="w-full text-left px-4 py-2 hover:bg-black/5 dark:hover:bg-white/5 flex items-center gap-2">
                            <span className="material-symbols-outlined text-[16px] text-primary">check_circle</span> Mark Completed
                          </button>
                        )}
                        <button onClick={(e) => { e.stopPropagation(); handleDelete(goal.id); setOpenDropdownId(null); }} className="w-full text-left px-4 py-2 hover:bg-error/10 text-error flex items-center gap-2">
                          <span className="material-symbols-outlined text-[16px]">delete</span> Delete Goal
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="flex justify-between items-end mb-2 flex-1">
                  <div>
                    <p className="font-label-md text-on-surface-variant mb-1">Current</p>
                    <p className="font-headline-lg text-on-surface">{formatCurrency(goal.currentAmount, user?.currency)}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-label-md text-on-surface-variant mb-1">Target</p>
                    <p className="font-body-md text-on-surface">{formatCurrency(goal.targetAmount, user?.currency)}</p>
                  </div>
                </div>

                <div className="w-full bg-surface-container-highest h-2 rounded-full overflow-hidden mt-4 relative">
                  <div 
                    className={`h-full chart-glow transition-all duration-1000 ease-out ${goal.status === 'COMPLETED' ? 'bg-secondary' : 'bg-gradient-to-r from-primary to-secondary'}`}
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
                <div className="flex justify-between items-center mt-2 mb-4">
                  <span className="text-xs text-on-surface-variant font-medium">{progress}%</span>
                  <span className="text-xs text-on-surface-variant">{remaining > 0 ? formatCurrency(remaining, user?.currency) : formatCurrency(0, user?.currency)} left</span>
                </div>

                <div className="mt-auto pt-4 border-t border-outline-variant/10 flex justify-between gap-4">
                  <div>
                    <p className="text-xs text-on-surface-variant mb-1 flex items-center gap-1"><span className="material-symbols-outlined text-[14px]">event_available</span> Predicted</p>
                    <p className={`text-sm font-semibold ${goal.predictedCompletionDate?.includes('Never') ? 'text-error' : 'text-on-surface'}`}>{goal.predictedCompletionDate || 'Uncertain'}</p>
                  </div>
                  {goal.deadline && (
                    <div className="text-right">
                      <p className="text-xs text-on-surface-variant mb-1 flex items-center justify-end gap-1"><span className="material-symbols-outlined text-[14px]">flag</span> Target</p>
                      <p className="text-sm font-semibold text-on-surface">{new Date(goal.deadline).toLocaleDateString(undefined, { year: 'numeric', month: 'long' })}</p>
                    </div>
                  )}
                </div>

                {goal.deadline && remaining > 0 && goal.status !== 'COMPLETED' && (
                  <div className="mt-3 pt-3 border-t border-outline-variant/10">
                    <p className="text-xs text-on-surface-variant mb-1 flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">savings</span> 
                      To Hit Target Date
                    </p>
                    <p className={`text-sm font-semibold ${goal.isPossibleToHitDeadline === false ? 'text-error' : 'text-on-surface'}`}>
                      {formatCurrency(goal.requiredMonthlySaving || 0, user?.currency)} / month
                    </p>
                    {goal.isPossibleToHitDeadline === false && (
                      <p className="text-[10px] text-error mt-1 leading-tight flex gap-1 items-start">
                        <span className="material-symbols-outlined text-[12px]">warning</span>
                        Not possible with your current remaining balance ({formatCurrency(overview?.remaining || 0, user?.currency)})
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {analyzedGoal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="w-full max-w-3xl glass-panel bg-surface-container/95 border border-outline-variant/30 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            
            <div className="p-6 border-b border-outline-variant/20 flex justify-between items-center bg-surface-dim/30">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary border border-primary/30">
                  <span className="material-symbols-outlined">auto_awesome</span>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-on-surface tracking-wide">{analyzedGoal.name} Analysis</h3>
                  <p className="text-xs text-primary font-medium tracking-widest uppercase">VaultIQ AI Planner</p>
                </div>
              </div>
              <button onClick={() => setAnalyzedGoal(null)} className="text-on-surface-variant hover:text-on-surface transition-colors w-8 h-8 flex items-center justify-center rounded-full hover:bg-black/10 dark:hover:bg-white/10">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="p-6 overflow-y-auto custom-scrollbar">
              {isAnalyzing ? (
                <div className="flex flex-col items-center justify-center py-16">
                  <div className="relative w-20 h-20 mb-6">
                    <div className="absolute inset-0 border-4 border-primary/20 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-primary rounded-full border-t-transparent animate-spin"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="material-symbols-outlined text-primary text-2xl animate-pulse">memory</span>
                    </div>
                  </div>
                  <h4 className="text-lg font-semibold text-on-surface mb-2">AI is analyzing your finances...</h4>
                  <p className="text-sm text-on-surface-variant text-center max-w-md">Calculating free cash flow, projecting expenses, and generating a customized faster saving strategy.</p>
                </div>
              ) : intelligence ? (
                <div className="flex flex-col gap-6 animate-in slide-in-from-bottom-4 duration-500">

                  <div className="glass-panel p-5 rounded-xl border border-outline-variant/15 bg-gradient-to-r from-primary/5 to-transparent">
                    <p className="text-sm text-on-surface leading-relaxed">{intelligence.insights}</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="glass-panel p-5 rounded-xl border-l-4 border-l-error/70 bg-gradient-to-r from-error/5 to-transparent">
                      <h4 className="text-sm font-bold text-on-surface flex items-center gap-2 mb-4">
                        <span className="material-symbols-outlined text-error">trending_down</span>
                        What's delaying your goals?
                      </h4>
                      <ul className="space-y-3">
                        {intelligence.delayingFactors.map((factor: any, idx) => {
                          const text = renderAIItem(factor);
                          return (
                            <li key={idx} className="text-sm text-on-surface-variant flex items-start gap-2">
                              <span className="material-symbols-outlined text-[16px] text-error mt-0.5 opacity-70">close</span>
                              {text}
                            </li>
                          );
                        })}
                        {intelligence.delayingFactors.length === 0 && (
                          <p className="text-sm text-on-surface-variant italic">Nothing is significantly delaying your progress right now.</p>
                        )}
                      </ul>
                    </div>

                    <div className="glass-panel p-5 rounded-xl border-l-4 border-l-secondary bg-gradient-to-r from-secondary/10 to-transparent">
                      <h4 className="text-sm font-bold text-on-surface flex items-center gap-2 mb-4">
                        <span className="material-symbols-outlined text-secondary">rocket_launch</span>
                        Faster Goal Strategy
                      </h4>
                      <ul className="space-y-3">
                        {intelligence.strategies.map((strategy: any, idx) => {
                          const text = renderAIItem(strategy);
                          return (
                            <li key={idx} className="text-sm text-on-surface flex items-start gap-2">
                              <span className="material-symbols-outlined text-[16px] text-secondary mt-0.5">check</span>
                              {text}
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  </div>

                  {intelligence.emiPlans && intelligence.emiPlans.length > 0 && (
                    <div className="glass-panel p-5 rounded-xl border-l-4 border-l-primary bg-gradient-to-r from-primary/10 to-transparent">
                      <h4 className="text-sm font-bold text-on-surface flex items-center gap-2 mb-4">
                        <span className="material-symbols-outlined text-primary">credit_card</span>
                        EMI & Financing Considerations
                      </h4>
                      <ul className="space-y-3">
                        {intelligence.emiPlans.map((plan: any, idx) => {
                          const text = renderAIItem(plan);
                          return (
                            <li key={idx} className="text-sm text-on-surface flex items-start gap-2">
                              <span className="material-symbols-outlined text-[16px] text-primary mt-0.5">info</span>
                              {text}
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}

                  <div className="text-center mt-2">
                    <p className="text-[10px] text-on-surface-variant opacity-50 uppercase tracking-widest">
                      Powered by {intelligence.modelUsed} • {intelligence.executionTimeMs}ms
                    </p>
                  </div>

                </div>
              ) : null}
            </div>

            <div className="p-4 border-t border-outline-variant/20 bg-surface-dim/50 flex justify-end">
              <button 
                onClick={() => setAnalyzedGoal(null)}
                className="px-6 py-2 rounded-lg bg-black/10 hover:bg-black/20 dark:bg-white/10 dark:hover:bg-white/20 text-on-surface font-medium text-sm transition-colors"
              >
                Close Analysis
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
