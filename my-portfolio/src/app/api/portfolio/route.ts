import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

export async function POST(request: Request) {
  try {
    const { password, data, verifyOnly } = await request.json();

    const expected = process.env.ADMIN_PASSWORD?.trim();
    if (!expected) {
      return NextResponse.json(
        { error: "ADMIN_PASSWORD is not set in .env.local (restart npm run dev after creating it)" },
        { status: 500 }
      );
    }

    if (!password || password.trim() !== expected) {
      return NextResponse.json({ error: "Invalid admin password" }, { status: 401 });
    }

    // Stop here if just verifying login
    if (verifyOnly) {
      return NextResponse.json({ ok: true });
    }

    const formattedJson = JSON.stringify(data, null, 2) + "\n";

    // 1. Local Development: Write directly to src/data/portfolio.json
    if (process.env.NODE_ENV === "development") {
      const filePath = path.join(process.cwd(), "src", "data", "portfolio.json");
      await fs.writeFile(filePath, formattedJson, "utf-8");
      return NextResponse.json({
        ok: true,
        message: "Saved locally to src/data/portfolio.json",
      });
    }

    // 2. Production: Commit directly to GitHub via REST API
    const { GITHUB_TOKEN, GITHUB_OWNER, GITHUB_REPO, GITHUB_BRANCH = "main" } = process.env;
    if (!GITHUB_TOKEN || !GITHUB_OWNER || !GITHUB_REPO) {
      return NextResponse.json(
        { error: "Missing GitHub environment variables in production" },
        { status: 500 }
      );
    }

const apiUrl = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/my-portfolio/src/data/portfolio.json`;    const headers = {
      Authorization: `Bearer ${GITHUB_TOKEN}`,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json",
    };

    const getRes = await fetch(`${apiUrl}?ref=${GITHUB_BRANCH}`, { headers });
    if (!getRes.ok) {
      throw new Error(`Failed to fetch file SHA: ${await getRes.text()}`);
    }
    const { sha } = await getRes.json();

    const putRes = await fetch(apiUrl, {
      method: "PUT",
      headers,
      body: JSON.stringify({
        message: "chore(portfolio): update content via /admin dashboard",
        content: Buffer.from(formattedJson).toString("base64"),
        sha,
        branch: GITHUB_BRANCH,
      }),
    });

    if (!putRes.ok) {
      throw new Error(`GitHub commit failed: ${await putRes.text()}`);
    }

    return NextResponse.json({
      ok: true,
      message: "Committed to GitHub. Vercel will deploy changes in ~30s.",
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to update portfolio" },
      { status: 500 }
    );
  }
}