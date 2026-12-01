import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { parseOsts } from "@/lib/osts-parser";

export async function POST(req: NextRequest) {
  try {
    const { filePath } = await req.json();
    if (!filePath) return NextResponse.json({ error: "filePath required" }, { status: 400 });

    const expanded = filePath.startsWith("~")
      ? path.join(process.env.HOME ?? "/", filePath.slice(1))
      : filePath;

    if (!fs.existsSync(expanded)) {
      return NextResponse.json({ error: `File not found: ${expanded}` }, { status: 404 });
    }

    const ext = path.extname(expanded).toLowerCase();
    if (ext !== ".osts" && ext !== ".ts") {
      return NextResponse.json({ error: "Only .osts and .ts files are supported" }, { status: 400 });
    }

    const raw = fs.readFileSync(expanded, "utf-8");
    const fileName = path.basename(expanded);

    // Extract clean TypeScript body from the .osts JSON envelope
    const { code, meta } = parseOsts(raw);

    return NextResponse.json({ content: code, meta, fileName, filePath: expanded });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Failed to read file" }, { status: 500 });
  }
}
