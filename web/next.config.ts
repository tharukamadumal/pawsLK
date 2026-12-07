import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Stock pet photos on the landing page.
  images: { remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }] },
};
export default nextConfig;
