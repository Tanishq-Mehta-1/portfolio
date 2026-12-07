import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

export async function POST(req: Request) {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json({ error: "Local dev only" }, { status: 403 });
  }
  const { data } = await req.json();
  if (!data) {
    return NextResponse.json({ error: "Missing data" }, { status: 400 });
  }
  const filePath = path.join(process.cwd(), "src", "data", "portfolio.json");
  await fs.writeFile(filePath, JSON.stringify(data, null, 2) + "\n", "utf8");
  return NextResponse.json({ ok: true });
}
