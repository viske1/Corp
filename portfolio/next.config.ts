import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // A lockfile in the home directory makes Next infer the wrong workspace
  // root, which breaks file watching (stale CSS in dev).
  turbopack: {
    root: __dirname,
  },
};

export default nextConfig;
