import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

export async function POST(req: Request) {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json({ error: "Local dev only" }, { status: 403 });
  }
  const { filename, base64 } = await req.json();
  if (!filename || !base64) {
    return NextResponse.json({ error: "Missing filename or base64" }, { status: 400 });
  }
  const safeName = path.basename(filename);
  const dir = path.join(process.cwd(), "public", "projects");
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, safeName), Buffer.from(base64, "base64"));
  return NextResponse.json({ url: `/projects/${safeName}` });
}
