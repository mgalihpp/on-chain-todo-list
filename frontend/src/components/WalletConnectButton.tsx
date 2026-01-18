"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";

/**
 * Wallet Connect Button component
 * Uses RainbowKit's ConnectButton with custom styling matching new design
 */
export function WalletConnectButton() {
    return (
        <ConnectButton.Custom>
            {({
                account,
                chain,
                openAccountModal,
                openChainModal,
                openConnectModal,
                authenticationStatus,
                mounted,
            }) => {
                const ready = mounted && authenticationStatus !== "loading";
                const connected =
                    ready &&
                    account &&
                    chain &&
                    (!authenticationStatus || authenticationStatus === "authenticated");

                return (
                    <div
                        {...(!ready && {
                            "aria-hidden": true,
                            style: {
                                opacity: 0,
                                pointerEvents: "none",
                                userSelect: "none",
                            },
                        })}
                    >
                        {(() => {
                            if (!connected) {
                                return (
                                    <button
                                        onClick={openConnectModal}
                                        type="button"
                                        className="flex items-center gap-2 cursor-pointer overflow-hidden rounded-lg h-10 px-5 bg-primary hover:bg-primary-hover transition-colors text-white text-sm font-bold leading-normal tracking-wide shadow-lg shadow-primary/20"
                                    >
                                        <span className="material-symbols-outlined text-[20px]">account_balance_wallet</span>
                                        <span className="truncate">Connect Wallet</span>
                                    </button>
                                );
                            }

                            if (chain.unsupported) {
                                return (
                                    <button
                                        onClick={openChainModal}
                                        type="button"
                                        className="flex items-center gap-2 cursor-pointer rounded-lg h-10 px-5 bg-red-600 hover:bg-red-700 transition-colors text-white text-sm font-bold"
                                    >
                                        <span className="material-symbols-outlined text-[20px]">error</span>
                                        <span>Wrong Network</span>
                                    </button>
                                );
                            }

                            return (
                                <div className="flex items-center gap-4">
                                    {/* Chain indicator */}
                                    <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-dark border border-surface-border text-xs text-slate-400">
                                        <span className="size-2 rounded-full bg-green-500 animate-pulse"></span>
                                        <span>{chain.name}</span>
                                    </div>

                                    {/* Account button */}
                                    <button
                                        onClick={openAccountModal}
                                        type="button"
                                        className="flex items-center gap-2 cursor-pointer overflow-hidden rounded-lg h-10 px-5 bg-primary hover:bg-primary-hover transition-colors text-white text-sm font-bold leading-normal tracking-wide shadow-lg shadow-primary/20"
                                    >
                                        <span className="material-symbols-outlined text-[20px]">account_balance_wallet</span>
                                        <span className="truncate">{account.displayName}</span>
                                    </button>
                                </div>
                            );
                        })()}
                    </div>
                );
            }}
        </ConnectButton.Custom>
    );
}
