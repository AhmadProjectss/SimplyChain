import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Coin logos come from CoinGecko's image CDN (URLs carry a ?timestamp query).
    remotePatterns: [
      { protocol: "https", hostname: "coin-images.coingecko.com", pathname: "/coins/images/**" },
      { protocol: "https", hostname: "assets.coingecko.com", pathname: "/coins/images/**" },
    ],
  },
};

export default nextConfig;
