import { NextRequest, NextResponse } from "next/server";
import { getScriptById } from "@/lib/storage";
import { serializeOsts } from "@/lib/osts-parser";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const script = getScriptById(id);
  if (!script) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const ostsContent = serializeOsts(script.code, { version: "0.3.0", body: script.code });
  const safeName = script.title.replace(/[^a-zA-Z0-9_-]/g, "_");

  return new NextResponse(ostsContent, {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="${safeName}.osts"`,
    },
  });
}
