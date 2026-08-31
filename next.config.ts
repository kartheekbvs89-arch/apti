import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static HTML export for GitHub Pages
  output: "export",
  // GitHub Pages serves the site at https://<user>.github.io/apti/
  basePath: "/apti",
  assetPrefix: "/apti/",
  // Disable server-side image optimization (not supported by static export)
  images: {
    unoptimized: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  // Generate trailing slashes for cleaner GitHub Pages URLs
  trailingSlash: true,
};

export default nextConfig;
