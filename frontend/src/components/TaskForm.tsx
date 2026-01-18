"use client";

import { useState, useEffect } from "react";
import { useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { todoListAbi, contractAddress } from "@/lib/contract";
import { Spinner, Toast } from "@/components";

interface TaskFormProps {
    onTaskAdded?: () => void;
}

/**
 * Task Form component (Sidebar style)
 * Form for adding new tasks to the todo list
 */
export function TaskForm({ onTaskAdded }: TaskFormProps) {
    const [description, setDescription] = useState("");
    const [deadline, setDeadline] = useState("");
    const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "loading"; isVisible: boolean }>({
        message: "",
        type: "success",
        isVisible: false
    });

    const {
        writeContract,
        data: hash,
        isPending: isWritePending,
        error: writeError,
        reset,
    } = useWriteContract();

    const {
        isLoading: isConfirming,
        isSuccess: isConfirmed,
        error: confirmError,
    } = useWaitForTransactionReceipt({ hash });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!description.trim()) return;

        // Convert deadline to Unix timestamp (0 if no deadline set)
        const deadlineTimestamp = deadline
            ? BigInt(Math.floor(new Date(deadline).getTime() / 1000))
            : BigInt(0);

        try {
            writeContract({
                address: contractAddress,
                abi: todoListAbi,
                functionName: "addTask",
                args: [description.trim(), deadlineTimestamp],
            });
        } catch (err) {
            console.error("Error adding task:", err);
            // Wagmi hook will handle error state, but we can catch immediate errors here
        }
    };

    // Handle Toast States
    useEffect(() => {
        if (isWritePending) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setToast({ message: "Check your wallet to confirm...", type: "loading", isVisible: true });
        } else if (isConfirming) {
            setToast({ message: "Minting task on blockchain...", type: "loading", isVisible: true });
        } else if (isConfirmed) {
            setToast({ message: "Task minted successfully!", type: "success", isVisible: true });

            // Cleanup form
            setDescription("");
            setDeadline("");
            reset();
            onTaskAdded?.();
        } else if (writeError || confirmError) {
            const error = writeError || confirmError;
            const msg = error?.message.includes("User rejected")
                ? "Transaction rejected"
                : "Transaction failed";
            setToast({ message: msg, type: "error", isVisible: true });
        }
    }, [isWritePending, isConfirming, isConfirmed, writeError, confirmError, onTaskAdded, reset]);

    const isPending = isWritePending || isConfirming;

    return (
        <>
            <div className="w-full lg:w-[360px] flex-shrink-0">
                <div className="sticky top-0 rounded-2xl bg-white dark:bg-surface-dark border border-gray-200 dark:border-surface-border p-6 shadow-xl shadow-black/5 dark:shadow-black/20">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">New On-Chain Task</h3>
                    <p className="text-sm text-slate-500 mb-6">Create a task stored permanently on the blockchain.</p>

                    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                        <div className="flex flex-col gap-2">
                            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                Task Details
                            </label>
                            <div className="relative">
                                <input
                                    type="text"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    disabled={isPending}
                                    className="w-full rounded-lg bg-slate-50 dark:bg-[#111218] border border-gray-200 dark:border-surface-border text-slate-900 dark:text-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary placeholder:text-slate-400 disabled:opacity-50"
                                    placeholder="What needs to be done?"
                                />
                            </div>
                        </div>

                        <div className="flex flex-col gap-2">
                            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                Deadline
                            </label>
                            <div className="relative">
                                <input
                                    type="date"
                                    value={deadline}
                                    onChange={(e) => setDeadline(e.target.value)}
                                    disabled={isPending}
                                    className="w-full rounded-lg bg-slate-50 dark:bg-[#111218] border border-gray-200 dark:border-surface-border text-slate-900 dark:text-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary [color-scheme:light] dark:[color-scheme:dark] disabled:opacity-50"
                                />
                            </div>
                        </div>

                        <div className="mt-2">
                            <button
                                type="submit"
                                disabled={isPending || !description.trim()}
                                className="group relative flex w-full items-center justify-center gap-2 rounded-lg bg-primary hover:bg-primary-hover disabled:bg-slate-600 disabled:cursor-not-allowed py-3 text-white font-bold transition-all shadow-lg shadow-primary/25 hover:shadow-primary/40 active:translate-y-0.5"
                            >
                                {isPending ? (
                                    <>
                                        <Spinner className="size-5" color="text-white" />
                                        <span>{isConfirming ? "Confirming..." : "Minting..."}</span>
                                    </>
                                ) : (
                                    <>
                                        <span>Mint Task</span>
                                        <span className="material-symbols-outlined text-[18px] group-hover:translate-x-1 transition-transform">arrow_forward</span>
                                    </>
                                )}
                            </button>
                            <p className="mt-3 text-center text-[10px] text-slate-400 flex items-center justify-center gap-1">
                                <span className="material-symbols-outlined text-[12px]">local_gas_station</span>
                                Estimated gas fee: ~0.002 ETH
                            </p>
                        </div>
                    </form>
                </div>

                {/* Contextual Card */}
                <div className="hidden lg:flex mt-6 p-4 rounded-xl bg-gradient-to-br from-primary/20 to-transparent border border-primary/10 flex-col items-center text-center">
                    <div className="size-12 rounded-full bg-primary/20 flex items-center justify-center text-primary mb-3">
                        <span className="material-symbols-outlined">verified_user</span>
                    </div>
                    <h4 className="text-sm font-bold text-white mb-1">Fully Decentralized</h4>
                    <p className="text-xs text-slate-400">Your tasks are censorship-resistant and owned by your wallet key.</p>
                </div>
            </div>

            {/* Global Toast for this component */}
            <Toast
                message={toast.message}
                type={toast.type}
                isVisible={toast.isVisible}
                onClose={() => setToast(prev => ({ ...prev, isVisible: false }))}
            />
        </>
    );
}
