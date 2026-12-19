import type { NextConfig } from "next";
import { createCipheriv, pbkdf2Sync, randomBytes } from "node:crypto";

const isProd = process.env.NODE_ENV === "production";
const adminPassword = process.env.ADMIN_PASSWORD;
const githubToken = process.env.GITHUB_TOKEN || "";

if (isProd && (!adminPassword || !githubToken)) {
  throw new Error("ADMIN_PASSWORD and GITHUB_TOKEN are required to build the admin page.");
}

function createAdminVault(password: string, token: string) {
  const salt = randomBytes(16);
  const iv = randomBytes(12);
  const key = pbkdf2Sync(password, salt, 310_000, 32, "sha256");
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([
    cipher.update(JSON.stringify({ token }), "utf8"),
    cipher.final(),
    cipher.getAuthTag(),
  ]);
  return [salt, iv, encrypted].map((part) => part.toString("base64")).join(".");
}

const adminVault = adminPassword ? createAdminVault(adminPassword, githubToken) : "";

const nextConfig: NextConfig = {
  ...(isProd && {
    output: "export",
    basePath: "/portfolio",
  }),
  images: {
    unoptimized: true,
  },
  env: {
    ADMIN_VAULT: adminVault,
    GITHUB_OWNER: process.env.GITHUB_OWNER || "Tanishq-Mehta-1",
    GITHUB_REPO: process.env.GITHUB_REPO || "portfolio",
    GITHUB_BRANCH: process.env.GITHUB_BRANCH || "main",
  },
};

export default nextConfig;
