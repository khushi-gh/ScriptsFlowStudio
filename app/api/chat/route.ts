import { NextRequest, NextResponse } from "next/server";
import { generateScript } from "@/lib/ai";
import { DEFAULT_MODEL } from "@/lib/models";

export async function POST(req: NextRequest) {
  try {
    const { prompt, history, model = DEFAULT_MODEL } = await req.json();
    if (!prompt) return NextResponse.json({ error: "prompt is required" }, { status: 400 });
    const result = await generateScript(model, prompt, history ?? []);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Failed" }, { status: 500 });
  }
}
