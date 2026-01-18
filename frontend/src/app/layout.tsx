import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";
import { WalletConnectButton } from "@/components/WalletConnectButton";

export const metadata: Metadata = {
  title: "On-Chain To-Do | Decentralized Task Manager",
  description: "A decentralized on-chain to-do list built with Solidity, Next.js, and RainbowKit",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html className="dark" lang="en">
      <head>
        {/* Google Fonts - Manrope & Noto Sans */}
        <link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Noto+Sans:wght@400;500;700&display=swap" rel="stylesheet" />
        {/* Material Symbols Icons */}
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
      </head>
      <body className="bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-white antialiased transition-colors duration-200" style={{ fontFamily: "'Manrope', 'Noto Sans', sans-serif" }}>
        <Providers>
          <div className="flex h-screen w-full flex-col overflow-hidden">
            {/* Top Navigation Bar */}
            <header className="flex items-center justify-between border-b border-gray-200 dark:border-surface-border bg-white dark:bg-[#111218] px-6 py-4 lg:px-10 z-20">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center size-10 rounded-xl bg-primary/10 text-primary">
                  <span className="material-symbols-outlined text-3xl">token</span>
                </div>
                <div>
                  <h2 className="text-xl font-bold leading-tight tracking-tight text-slate-900 dark:text-white">On-Chain To-Do</h2>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Decentralized Task Manager</p>
                </div>
              </div>
              <WalletConnectButton />
            </header>

            {/* Main Content */}
            <div className="flex flex-1 overflow-hidden relative">
              <main className="flex-1 overflow-y-auto p-4 lg:p-10 scrollbar-hide">
                {children}
              </main>
            </div>
          </div>
        </Providers>
      </body>
    </html>
  );
}
