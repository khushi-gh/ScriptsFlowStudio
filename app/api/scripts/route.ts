import { NextRequest, NextResponse } from "next/server";
import { getScripts, saveScript } from "@/lib/storage";
import { Script } from "@/lib/types";
import { v4 as uuidv4 } from "uuid";

export async function GET() {
  try {
    const scripts = getScripts();
    return NextResponse.json(scripts);
  } catch (err) {
    return NextResponse.json({ error: "Failed to load scripts" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const script: Script = {
      id: body.id ?? uuidv4(),
      title: body.title ?? "Untitled Script",
      description: body.description ?? "",
      code: body.code ?? "",
      tags: body.tags ?? [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    saveScript(script);
    return NextResponse.json(script);
  } catch (err) {
    return NextResponse.json({ error: "Failed to save script" }, { status: 500 });
  }
}
