import { create } from 'zustand';

interface VaultIQState {
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
  transactions: any[];
  setTransactions: (transactions: any[]) => void;
  dashboardStats: any;
  setDashboardStats: (stats: any) => void;
}

export const useStore = create<VaultIQState>((set) => ({
  isSidebarOpen: true,
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  transactions: [],
  setTransactions: (transactions) => set({ transactions }),
  dashboardStats: null,
  setDashboardStats: (dashboardStats) => set({ dashboardStats }),
}));
