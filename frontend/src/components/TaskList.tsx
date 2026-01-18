"use client";

import { useState, useEffect } from "react";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { todoListAbi, contractAddress } from "@/lib/contract";
import { formatDistanceToNow } from "date-fns";
import { Spinner, Toast } from "@/components";

interface Task {
    description: string;
    completed: boolean;
    createdAt: bigint;
    deadline: bigint;
}

interface TaskListProps {
    refreshTrigger?: number;
    onStatsChange?: (total: number, completed: number, pending: number) => void;
}

export function TaskList({ refreshTrigger, onStatsChange }: TaskListProps) {
    const { isConnected, address } = useAccount();
    const [localTasks, setLocalTasks] = useState<Task[]>([]);
    const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "loading"; isVisible: boolean }>({
        message: "",
        type: "success",
        isVisible: false
    });

    const [filter, setFilter] = useState<"all" | "pending" | "completed">("all");
    const [sort, setSort] = useState<"newest" | "deadline">("newest");

    // Contract Read
    const { data: tasks, refetch, isLoading: isReading } = useReadContract({
        address: contractAddress,
        abi: todoListAbi,
        functionName: "getMyTasks",
        account: address,
        query: {
            enabled: isConnected,
        },
    });

    // Sync local state
    useEffect(() => {
        if (tasks) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setLocalTasks([...tasks] as Task[]);
        }
    }, [tasks]);

    // Handle refresh trigger from parent
    useEffect(() => {
        if (refreshTrigger !== undefined && refreshTrigger > 0) {
            const timer = setTimeout(() => refetch(), 3000);
            return () => clearTimeout(timer);
        }
    }, [refreshTrigger, refetch]);

    // Update stats when tasks change
    useEffect(() => {
        if (tasks && onStatsChange) {
            const total = tasks.length;
            const completed = (tasks as Task[]).filter((t) => t.completed).length;
            const pending = total - completed;
            onStatsChange(total, completed, pending);
        }
    }, [tasks, onStatsChange]);

    // Contract Write (Toggle/Delete)
    const { writeContract, data: hash, isPending: isWritePending, error: writeError, reset } = useWriteContract();

    const { isLoading: isConfirming, isSuccess: isConfirmed, error: confirmError } = useWaitForTransactionReceipt({ hash });

    // Handle Toast States for Actions
    useEffect(() => {
        if (isWritePending) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setToast({ message: "Check wallet to confirm action...", type: "loading", isVisible: true });
        } else if (isConfirming) {
            setToast({ message: "Processing transaction on-chain...", type: "loading", isVisible: true });
        } else if (isConfirmed) {
            setToast({ message: "Action completed successfully!", type: "success", isVisible: true });
            refetch(); // Refresh list
            reset();
        } else if (writeError || confirmError) {
            const error = writeError || confirmError;
            const msg = error?.message.includes("User rejected") ? "Action rejected" : "Action failed";
            setToast({ message: msg, type: "error", isVisible: true });
        }
    }, [isWritePending, isConfirming, isConfirmed, writeError, confirmError, refetch, reset]);

    const handleToggle = (index: number) => {
        writeContract({
            address: contractAddress,
            abi: todoListAbi,
            functionName: "toggleTask",
            args: [BigInt(index)],
        });
    };

    const handleDelete = (index: number) => {
        writeContract({
            address: contractAddress,
            abi: todoListAbi,
            functionName: "deleteTask",
            args: [BigInt(index)],
        });
    };

    if (!isConnected) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
                <div className="size-20 bg-slate-100 dark:bg-surface-dark rounded-full flex items-center justify-center mb-2">
                    <span className="material-symbols-outlined text-4xl text-slate-400">account_balance_wallet</span>
                </div>
                <h3 className="text-xl font-bold text-slate-800 dark:text-white">Connect Wallet</h3>
                <p className="text-slate-500 max-w-xs">Please connect your wallet to view and manage your decentralized tasks.</p>
            </div>
        );
    }

    if (isReading) {
        return (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
                <Spinner className="size-10" color="text-primary" />
                <p className="text-slate-500 animate-pulse">Loading tasks from blockchain...</p>
            </div>
        );
    }

    if (!localTasks || localTasks.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
                <div className="size-20 bg-slate-100 dark:bg-surface-dark rounded-full flex items-center justify-center mb-2">
                    <span className="material-symbols-outlined text-4xl text-slate-400">assignment</span>
                </div>
                <h3 className="text-xl font-bold text-slate-800 dark:text-white">No Tasks Yet</h3>
                <p className="text-slate-500 max-w-xs">You don&apos;t have any tasks on the blockchain yet. Create one to get started!</p>
            </div>
        );
    }

    const isLoading = isWritePending || isConfirming;

    // Filter and Sort Logic
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    // const [filter, setFilter]... moved to top

    // Map tasks to include original index for stable actions (toggle/delete)
    const indexedTasks = localTasks.map((t, i) => ({ ...t, originalIndex: i }));

    const displayTasks = indexedTasks
        .filter((t) => {
            if (filter === "pending") return !t.completed;
            if (filter === "completed") return t.completed;
            return true;
        })
        .sort((a, b) => {
            if (sort === "deadline") {
                // If deadline is 0, put last.
                const da = Number(a.deadline) || Number.MAX_SAFE_INTEGER;
                const db = Number(b.deadline) || Number.MAX_SAFE_INTEGER;
                return da - db;
            }
            // newest (createdAt DESC)
            return Number(b.createdAt) - Number(a.createdAt);
        });

    return (
        <div className="flex-1 w-full flex flex-col gap-4">
            {/* Header controls */}
            <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    Your Tasks
                    <span className="text-xs font-normal px-2 py-0.5 rounded-md bg-slate-200 dark:bg-surface-border text-slate-600 dark:text-slate-400">
                        {localTasks.filter(t => !t.completed).length} Active
                    </span>
                </h3>
                <div className="flex gap-2">
                    <button
                        onClick={() => {
                            const next = filter === "all" ? "pending" : filter === "pending" ? "completed" : "all";
                            setFilter(next);
                        }}
                        className="p-2 text-slate-500 hover:text-primary transition-colors relative"
                        title={`Filter: ${filter}`}
                    >
                        <span className="material-symbols-outlined">filter_list</span>
                        {filter !== "all" && <span className="absolute top-1 right-1 size-2 rounded-full bg-primary" />}
                    </button>
                    <button
                        onClick={() => setSort(prev => prev === "newest" ? "deadline" : "newest")}
                        className="p-2 text-slate-500 hover:text-primary transition-colors"
                        title={`Sort by: ${sort}`}
                    >
                        <span className="material-symbols-outlined">sort</span>
                    </button>
                    <button
                        onClick={() => refetch()}
                        className="p-2 text-slate-500 hover:text-primary transition-colors"
                        title="Refresh"
                    >
                        <span className="material-symbols-outlined">refresh</span>
                    </button>
                </div>
            </div>

            <div className="flex flex-col gap-3">
                {displayTasks.map((item) => (
                    <TaskItem
                        key={`${item.originalIndex}-${item.createdAt}`}
                        task={item}
                        index={item.originalIndex}
                        onToggle={() => handleToggle(item.originalIndex)}
                        onDelete={() => handleDelete(item.originalIndex)}
                        isLoading={isLoading}
                    />
                ))}
            </div>

            <Toast
                message={toast.message}
                type={toast.type}
                isVisible={toast.isVisible}
                onClose={() => setToast(prev => ({ ...prev, isVisible: false }))}
            />
        </div>
    );
}

function formatDate(timestamp: bigint) {
    try {
        return formatDistanceToNow(Number(timestamp) * 1000, { addSuffix: true });
    } catch (e) {
        return "Unknown date";
    }
}

interface TaskItemProps {
    task: Task;
    index: number;
    onToggle: () => void;
    onDelete: () => void;
    isLoading: boolean;
}

function TaskItem({ task, index, onToggle, onDelete, isLoading }: TaskItemProps) {
    const isCompleted = task.completed;

    return (
        <div className={`group relative flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-xl border transition-all shadow-sm ${isCompleted
            ? "bg-white/50 dark:bg-surface-dark/50 border-gray-200 dark:border-surface-border opacity-75 hover:opacity-100"
            : "bg-white dark:bg-surface-dark border-gray-200 dark:border-surface-border hover:border-primary/40"
            }`}>
            {/* Status Icon */}
            <div className={`flex items-center justify-center size-10 rounded-full shrink-0 ${isCompleted
                ? "bg-green-500/10 text-green-600 dark:text-green-500"
                : "bg-amber-500/10 text-amber-600 dark:text-amber-500"
                }`}>
                <span className="material-symbols-outlined">
                    {isCompleted ? "task_alt" : "schedule"}
                </span>
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
                <h4 className={`text-base font-medium truncate ${isCompleted
                    ? "text-slate-700 dark:text-slate-300 line-through decoration-slate-400"
                    : "text-slate-900 dark:text-white font-semibold"
                    }`}>
                    {task.description}
                </h4>

                <div className="flex items-center gap-3 mt-1 text-xs text-slate-500 dark:text-slate-500">
                    <span className="flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">calendar_today</span>
                        {Number(task.deadline) > 0
                            ? `Due ${formatDate(task.deadline)}`
                            : `Created ${formatDate(task.createdAt)}`
                        }
                    </span>
                    <span className="size-1 rounded-full bg-slate-600"></span>
                    <span className={`font-medium px-2 py-0.5 rounded text-[10px] uppercase tracking-wide ${isCompleted
                        ? "text-green-600 dark:text-green-400 bg-green-500/10"
                        : "text-amber-600 dark:text-amber-400 bg-amber-500/10"
                        }`}>
                        {isCompleted ? "Done" : "Pending"}
                    </span>
                </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 border-t sm:border-t-0 border-gray-100 dark:border-surface-border pt-3 sm:pt-0 mt-2 sm:mt-0 justify-end">
                <button
                    onClick={onToggle}
                    disabled={isLoading}
                    className={`flex items-center justify-center size-9 rounded-lg transition-colors disabled:opacity-50 ${isCompleted
                        ? "bg-primary/10 text-primary hover:bg-primary/20"
                        : "hover:bg-green-500/10 text-slate-400 hover:text-green-500"
                        }`}
                    title={isCompleted ? "Undo" : "Mark as Done"}
                >
                    <span className="material-symbols-outlined">
                        {isCompleted ? "undo" : "check"}
                    </span>
                </button>

                <button
                    onClick={onDelete}
                    disabled={isLoading}
                    className="flex items-center justify-center size-9 rounded-lg hover:bg-red-500/10 text-slate-400 hover:text-red-500 transition-colors disabled:opacity-50"
                    title="Delete Task"
                >
                    <span className="material-symbols-outlined">delete</span>
                </button>
            </div>

            {/* Loading Overlay for Item */}
            {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-surface-dark/50 rounded-xl z-10 cursor-not-allowed">
                    {/* Optional: Add spinner here if we want per-item spinner, but global toast covers "Processing..." */}
                </div>
            )}
        </div>
    );
}
