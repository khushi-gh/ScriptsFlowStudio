import { NextRequest, NextResponse } from "next/server";
import { generateFlowScript } from "@/lib/ai";
import { DEFAULT_MODEL } from "@/lib/models";

export async function POST(req: NextRequest) {
  try {
    const { description, model = DEFAULT_MODEL } = await req.json();
    if (!description) return NextResponse.json({ error: "description required" }, { status: 400 });
    const code = await generateFlowScript(model, description);
    return NextResponse.json({ code });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Failed" }, { status: 500 });
  }
}
