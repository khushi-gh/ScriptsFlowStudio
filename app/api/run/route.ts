import { NextRequest, NextResponse } from "next/server";
import { runScript } from "@/lib/excel-runner";
import path from "path";
import { getUploadsDir } from "@/lib/storage";

export async function POST(req: NextRequest) {
  try {
    const { code, fileName } = await req.json();

    if (!code) {
      return NextResponse.json({ error: "code is required" }, { status: 400 });
    }

    let filePath: string | undefined;
    if (fileName) {
      filePath = path.join(getUploadsDir(), fileName);
    }

    const result = await runScript(code, filePath);
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to run script";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
