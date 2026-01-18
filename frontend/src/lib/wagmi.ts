"use client";

import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { http } from "viem";
import { sepolia } from "wagmi/chains";

/**
 * Wagmi configuration with RainbowKit
 * Configured for Sepolia testnet
 */
export const config = getDefaultConfig({
    appName: "On-Chain Todo List",
    // Get your projectId from https://cloud.walletconnect.com
    projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || "demo",
    chains: [sepolia],

    transports: {
        [sepolia.id]: http(
            process.env.NEXT_PUBLIC_ALCHEMY_API_KEY ||
            "https://rpc.sepolia.org"
        ),
    },

    ssr: true, // Enable server-side rendering support
});
