"use client";

import { useState, useCallback } from "react";
import { useAccount } from "wagmi";
import { TaskForm, TaskList, StatsCards } from "@/components";

/**
 * Home Page - On-Chain To-Do Dashboard
 */
export default function Home() {
  const { isConnected } = useAccount();
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [stats, setStats] = useState({ total: 0, completed: 0, pending: 0 });

  const handleTaskAdded = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  const handleStatsChange = useCallback((total: number, completed: number, pending: number) => {
    setStats({ total, completed, pending });
  }, []);

  if (!isConnected) {
    return (
      <div className="mx-auto max-w-6xl flex flex-col gap-8">
        {/* Stats Section (empty state) */}
        <StatsCards totalTasks={0} completedTasks={0} pendingTasks={0} />

        {/* Not connected state */}
        <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-surface-dark rounded-2xl border border-gray-200 dark:border-surface-border">
          <div className="size-20 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-6">
            <span className="material-symbols-outlined text-5xl">account_balance_wallet</span>
          </div>
          <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Connect Your Wallet</h3>
          <p className="text-slate-500 dark:text-slate-400 max-w-md text-center mb-6">
            Connect your wallet to view and manage your personal on-chain to-do list.
            Your tasks are stored securely on the Ethereum blockchain.
          </p>
          <div className="flex items-center justify-center gap-6 text-sm text-slate-500">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-green-500">check_circle</span>
              Sepolia Testnet
            </div>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-green-500">check_circle</span>
              Free to use
            </div>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-green-500">check_circle</span>
              Your data, your keys
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl flex flex-col gap-8">
      {/* Main Content Area */}
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* Left Column: Stats & List */}
        <div className="flex-1 w-full space-y-8">
          <StatsCards
            totalTasks={stats.total}
            completedTasks={stats.completed}
            pendingTasks={stats.pending}
          />

          <TaskList
            refreshTrigger={refreshTrigger}
            onStatsChange={handleStatsChange}
          />
        </div>

        {/* Right Column: Sidebar Form */}
        <TaskForm onTaskAdded={handleTaskAdded} />
      </div>
    </div>
  );
}
