import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { serializeOsts, OstsFile } from "@/lib/osts-parser";

export async function POST(req: NextRequest) {
  try {
    const { filePath, content, meta } = await req.json() as { filePath: string; content: string; meta?: OstsFile };

    if (!filePath || content === undefined) {
      return NextResponse.json({ error: "filePath and content required" }, { status: 400 });
    }

    const expanded = filePath.startsWith("~")
      ? path.join(process.env.HOME ?? "/", filePath.slice(1))
      : filePath;

    const ext = path.extname(expanded).toLowerCase();
    if (ext !== ".osts" && ext !== ".ts") {
      return NextResponse.json({ error: "Only .osts and .ts files can be saved" }, { status: 400 });
    }

    // Backup original
    if (fs.existsSync(expanded)) {
      fs.copyFileSync(expanded, `${expanded}.backup`);
    }

    // For .osts files, re-wrap the TypeScript body back into the JSON envelope
    let toWrite: string;
    if (ext === ".osts" && meta) {
      toWrite = serializeOsts(content, meta);
    } else {
      toWrite = content;
    }

    fs.writeFileSync(expanded, toWrite, "utf-8");
    return NextResponse.json({ success: true, savedTo: expanded });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Failed to save file" }, { status: 500 });
  }
}
