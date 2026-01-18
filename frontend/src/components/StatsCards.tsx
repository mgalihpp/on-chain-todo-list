"use client";

interface StatsCardsProps {
    totalTasks: number;
    completedTasks: number;
    pendingTasks: number;
}

/**
 * Stats Cards component
 * Displays task statistics in three cards
 */
export function StatsCards({ totalTasks, completedTasks, pendingTasks }: StatsCardsProps) {
    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    return (
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6">
            {/* Total Tasks */}
            <div className="flex flex-col gap-1 rounded-xl p-6 bg-white dark:bg-surface-dark border border-gray-200 dark:border-surface-border shadow-sm group hover:border-primary/50 transition-all">
                <div className="flex justify-between items-start">
                    <p className="text-slate-500 dark:text-slate-400 text-sm font-medium uppercase tracking-wider">Total Tasks</p>
                    <span className="material-symbols-outlined text-slate-400 group-hover:text-primary transition-colors">list_alt</span>
                </div>
                <p className="text-slate-900 dark:text-white text-3xl font-bold mt-2">{totalTasks}</p>
                <div className="text-xs text-slate-500 mt-1">All time minted tasks</div>
            </div>

            {/* Completed */}
            <div className="flex flex-col gap-1 rounded-xl p-6 bg-white dark:bg-surface-dark border border-gray-200 dark:border-surface-border shadow-sm group hover:border-green-500/50 transition-all">
                <div className="flex justify-between items-start">
                    <p className="text-slate-500 dark:text-slate-400 text-sm font-medium uppercase tracking-wider">Completed</p>
                    <span className="material-symbols-outlined text-slate-400 group-hover:text-green-500 transition-colors">check_circle</span>
                </div>
                <p className="text-slate-900 dark:text-white text-3xl font-bold mt-2">{completedTasks}</p>
                <div className="text-xs text-green-600 dark:text-green-400 mt-1 flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">trending_up</span>
                    <span>{completionRate}% Completion Rate</span>
                </div>
            </div>

            {/* Pending */}
            <div className="flex flex-col gap-1 rounded-xl p-6 bg-white dark:bg-surface-dark border border-gray-200 dark:border-surface-border shadow-sm group hover:border-amber-500/50 transition-all">
                <div className="flex justify-between items-start">
                    <p className="text-slate-500 dark:text-slate-400 text-sm font-medium uppercase tracking-wider">Pending</p>
                    <span className="material-symbols-outlined text-slate-400 group-hover:text-amber-500 transition-colors">pending</span>
                </div>
                <p className="text-slate-900 dark:text-white text-3xl font-bold mt-2">{pendingTasks}</p>
                <div className="text-xs text-amber-600 dark:text-amber-400 mt-1">Requiring attention</div>
            </div>
        </section>
    );
}
