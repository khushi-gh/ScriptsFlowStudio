import { NextRequest, NextResponse } from "next/server";
import { writeFile } from "fs/promises";
import path from "path";
import { getUploadsDir } from "@/lib/storage";
import { parseOsts } from "@/lib/osts-parser";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) return NextResponse.json({ error: "No file uploaded" }, { status: 400 });

    const ext = path.extname(file.name).toLowerCase();
    if (ext !== ".osts" && ext !== ".ts") {
      return NextResponse.json({ error: "Only .osts and .ts files are supported" }, { status: 400 });
    }

    const raw = await file.text();

    // Extract clean TypeScript body — never write back to original
    const { code, meta } = parseOsts(raw);

    return NextResponse.json({ content: code, meta, fileName: file.name });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Upload failed" }, { status: 500 });
  }
}
