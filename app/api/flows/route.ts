import { NextRequest, NextResponse } from "next/server";
import { getFlows, saveFlow } from "@/lib/storage";
import { Flow } from "@/lib/types";
import { v4 as uuidv4 } from "uuid";

export async function GET() {
  try {
    const flows = getFlows();
    return NextResponse.json(flows);
  } catch {
    return NextResponse.json({ error: "Failed to load flows" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const flow: Flow = {
      id: body.id ?? uuidv4(),
      title: body.title ?? "Untitled Flow",
      description: body.description ?? "",
      nodes: body.nodes ?? [],
      edges: body.edges ?? [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    saveFlow(flow);
    return NextResponse.json(flow);
  } catch {
    return NextResponse.json({ error: "Failed to save flow" }, { status: 500 });
  }
}
