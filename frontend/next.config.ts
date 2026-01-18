import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  // Set the turbopack root to this frontend directory
  turbopack: {
    root: path.resolve(__dirname),
  },
  // Webpack fallback for Node.js modules (needed for some Web3 libraries)
  webpack: (config) => {
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
      net: false,
      tls: false,
    };
    return config;
  },
};

export default nextConfig;
