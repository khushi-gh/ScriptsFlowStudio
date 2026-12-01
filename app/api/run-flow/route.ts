import { NextRequest, NextResponse } from "next/server";
import { runScript } from "@/lib/excel-runner";
import path from "path";
import fs from "fs";
import { getUploadsDir } from "@/lib/storage";

export async function POST(req: NextRequest) {
  try {
    const { code, localPath, fileName } = await req.json();

    if (!code) return NextResponse.json({ error: "code is required" }, { status: 400 });

    let filePath: string | undefined;

    if (localPath) {
      // Expand ~ to home directory
      const expanded = localPath.startsWith("~")
        ? path.join(process.env.HOME ?? "/", localPath.slice(1))
        : localPath;

      if (!fs.existsSync(expanded)) {
        return NextResponse.json({ error: `File not found: ${expanded}` }, { status: 400 });
      }
      filePath = expanded;
    } else if (fileName) {
      filePath = path.join(getUploadsDir(), fileName);
    }

    const result = await runScript(code, filePath);
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to run flow";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
