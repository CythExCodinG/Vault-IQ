import React, { useEffect, useState } from 'react';
import { fetchApi } from '../lib/api';
import { useAuth } from '../hooks/useAuth';
import { formatCurrency } from '../lib/utils';

type Transaction = {
  id: string;
  merchant: string;
  amount: number;
  date: string;
  category: string;
  paymentType?: string;
};

export default function Transactions() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [merchant, setMerchant] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('FOOD');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentType, setPaymentType] = useState('CARD');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadTransactions = async () => {
      try {
        const data = await fetchApi('/transactions');
        setTransactions(data);

    } catch (error) {
      console.error("Failed to load transactions:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTransactions();
  }, []);

  const handleAddTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await fetchApi('/transactions', {
        method: 'POST',
        body: JSON.stringify({ merchant, amount, category, date, paymentType }),
      });
      setShowForm(false);
      setMerchant('');
      setAmount('');
      loadTransactions(); // Reload list
    } catch (error) {
      console.error("Failed to add transaction:", error);
      alert("Failed to add transaction");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteTransaction = async (id: string) => {
    if (!confirm("Are you sure you want to delete this transaction?")) return;
    
    try {
      await fetchApi(`/transactions/${id}`, {
        method: 'DELETE',
      });
      loadTransactions(); // Reload list
    } catch (error) {
      console.error("Failed to delete transaction:", error);
      alert("Failed to delete transaction");
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h2 className="font-headline-xl text-headline-xl text-on-surface mb-2">Transactions</h2>
          <p className="font-body-lg text-body-lg text-on-surface-variant">View and manage your transactions.</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-primary to-secondary text-white font-bold text-label-md hover:shadow-[0_0_15px_rgba(195,198,212,0.2)] transition-all"
        >
          <span className="material-symbols-outlined text-[18px]">{showForm ? 'close' : 'add'}</span>
          {showForm ? 'Cancel' : 'Add Transaction'}
        </button>
      </div>

      {showForm && (
        <div className="glass-panel rounded-xl p-6 animate-in slide-in-from-top-4">
          <h3 className="font-headline-md text-on-surface mb-4">Add Manual Transaction</h3>
          <form onSubmit={handleAddTransaction} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
            <div>
              <label className="block text-xs font-semibold text-[#909096] uppercase mb-1.5">Merchant</label>
              <input type="text" required value={merchant} onChange={e => setMerchant(e.target.value)} className="w-full rounded-lg bg-surface-container border border-outline-variant/30 px-4 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary/40 focus:border-primary/40 transition-all" placeholder="e.g. Starbucks" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#909096] uppercase mb-1.5">Amount ({user?.currency || 'INR'})</label>
              <input type="number" step="0.01" required value={amount} onChange={e => setAmount(e.target.value)} className="w-full rounded-lg bg-surface-container border border-outline-variant/30 px-4 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary/40 focus:border-primary/40 transition-all" placeholder="0.00" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#909096] uppercase mb-1.5">Date</label>
              <input type="date" required value={date} onChange={e => setDate(e.target.value)} className="w-full rounded-lg bg-surface-container border border-outline-variant/30 px-4 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary/40 focus:border-primary/40 transition-all" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#909096] uppercase mb-1.5">Category</label>
              <select value={category} onChange={e => setCategory(e.target.value)} className="w-full rounded-lg bg-surface-container border border-outline-variant/30 px-4 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary/40 focus:border-primary/40 transition-all">
                <option value="FOOD" className="bg-surface text-on-surface">Food & Dining</option>
                <option value="TRANSPORT" className="bg-surface text-on-surface">Transport</option>
                <option value="SHOPPING" className="bg-surface text-on-surface">Shopping</option>
                <option value="ENTERTAINMENT" className="bg-surface text-on-surface">Entertainment</option>
                <option value="UTILITIES" className="bg-surface text-on-surface">Utilities</option>
                <option value="SUBSCRIPTIONS" className="bg-surface text-on-surface">Subscriptions</option>
                <option value="OTHER" className="bg-surface text-on-surface">Other</option>
              </select>
            </div>
            <button type="submit" disabled={isSubmitting} className="w-full rounded-lg bg-gradient-to-r from-primary to-secondary px-4 py-2.5 text-sm font-bold text-white hover:shadow-[0_0_24px_rgba(195,198,212,0.25)] transition-all duration-300 disabled:opacity-50 h-[42px]">
              {isSubmitting ? 'Saving...' : 'Save'}
            </button>
          </form>
        </div>
      )}

      <div className="glass-panel rounded-xl p-6">
        {isLoading ? (
          <div className="flex justify-center py-10">
            <span className="material-symbols-outlined animate-spin text-primary text-4xl">sync</span>
          </div>
        ) : transactions.length === 0 ? (
          <div className="text-center py-10">
            <span className="material-symbols-outlined text-6xl text-on-surface-variant mb-4">receipt_long</span>
            <h3 className="font-headline-md text-on-surface mb-2">No Transactions Found</h3>
            <p className="text-on-surface-variant">Try syncing your Gmail to pull in recent receipts.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-variant/20 text-on-surface-variant font-label-md uppercase tracking-wider">
                  <th className="pb-4 px-4 font-semibold">Date</th>
                  <th className="pb-4 px-4 font-semibold">Merchant</th>
                  <th className="pb-4 px-4 font-semibold">Category</th>
                  <th className="pb-4 px-4 font-semibold text-right">Amount</th>
                  <th className="pb-4 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((t) => (
                  <tr key={t.id} className="border-b border-outline-variant/10 hover:bg-black/5 dark:hover:bg-white/5 transition-colors group">
                    <td className="py-4 px-4 text-on-surface-variant font-body-sm whitespace-nowrap">
                      {new Date(t.date).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-4 font-body-md text-on-surface font-medium">
                      {t.merchant}
                    </td>
                    <td className="py-4 px-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20">
                        {t.category}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-right font-body-md text-on-surface font-medium">
                      {formatCurrency(t.amount, user?.currency)}
                    </td>
                    <td className="py-4 px-4 text-right">
                      <button 
                        onClick={() => handleDeleteTransaction(t.id)}
                        className="text-on-surface-variant hover:text-error transition-colors p-1"
                        title="Delete Transaction"
                      >
                        <span className="material-symbols-outlined text-[18px]">delete</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
