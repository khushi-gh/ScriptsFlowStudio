import { NextRequest, NextResponse } from "next/server";
import { improveScript } from "@/lib/ai";
import { DEFAULT_MODEL } from "@/lib/models";

export async function POST(req: NextRequest) {
  try {
    const { code, instruction, model = DEFAULT_MODEL } = await req.json();
    if (!code || !instruction) return NextResponse.json({ error: "code and instruction required" }, { status: 400 });
    const improved = await improveScript(model, code, instruction);
    return NextResponse.json({ code: improved });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Failed" }, { status: 500 });
  }
}
