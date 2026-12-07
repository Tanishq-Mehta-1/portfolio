import type { NextConfig } from "next";

const isGithubActions = process.env.GITHUB_ACTIONS === "true";

const nextConfig: NextConfig = {
  output: isGithubActions ? "export" : undefined,
  basePath: isGithubActions ? "/portfolio" : undefined,
  env: {
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || "admin",
    GITHUB_TOKEN: process.env.GITHUB_TOKEN || "",
    GITHUB_OWNER: process.env.GITHUB_OWNER || "Tanishq-Mehta-1",
    GITHUB_REPO: process.env.GITHUB_REPO || "portfolio",
    GITHUB_BRANCH: process.env.GITHUB_BRANCH || "main",
  },
  images: {
    unoptimized: true,
  },
};

export default nextConfig;