import type { NextConfig } from "next";

const isGithubActions = process.env.GITHUB_ACTIONS === "true";
const isProd = process.env.NODE_ENV === "production";

const nextConfig: NextConfig = {
    ...(isProd && {
        output: isGithubActions ? "export" : undefined,
    basePath: "/portfolio",
  }),
    images: {
        unoptimized: true,
    },
    env: {
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || "admin",
    GITHUB_TOKEN: process.env.GITHUB_TOKEN || "",
    GITHUB_OWNER: process.env.GITHUB_OWNER || "Tanishq-Mehta-1",
    GITHUB_REPO: process.env.GITHUB_REPO || "portfolio",
    GITHUB_BRANCH: process.env.GITHUB_BRANCH || "main",
    },
};

export default nextConfig;