import { NextRequest, NextResponse } from "next/server";
import { serializeOsts, OstsFile } from "@/lib/osts-parser";

export async function POST(req: NextRequest) {
  try {
    const { code, fileName, meta } = await req.json() as { code: string; fileName: string; meta?: OstsFile };

    if (!code) return NextResponse.json({ error: "code is required" }, { status: 400 });

    const name = (fileName || "script").replace(/\.(osts|ts)$/, "");

    // Wrap the TypeScript back into proper .osts JSON envelope
    const ostsContent = serializeOsts(code, meta ?? { version: "0.3.0", body: code });

    return new NextResponse(ostsContent, {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="${name}.osts"`,
      },
    });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Failed" }, { status: 500 });
  }
}
