import { NextResponse } from "next/server";
import { analyzeThreats } from "@/lib/gemini";
import { AnalyzeRequestSchema } from "@/lib/zodSchemas";
import { saveMission } from "@/lib/db";
import type { MissionLog } from "@/types";

export async function POST(req: Request): Promise<NextResponse> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body", field: "body" },
      { status: 400 }
    );
  }

  const parsed = AnalyzeRequestSchema.safeParse(body);
  if (!parsed.success) {
    const firstError = parsed.error.errors[0];
    return NextResponse.json(
      {
        error: firstError.message,
        field: firstError.path.join(".") || "query",
      },
      { status: 400 }
    );
  }

  const { query } = parsed.data;

  let missionResult;
  try {
    missionResult = await analyzeThreats(query);
  } catch {
    // Retry once after 500ms delay
    await new Promise<void>((resolve) => setTimeout(resolve, 500));
    try {
      missionResult = await analyzeThreats(query);
    } catch {
      return NextResponse.json(
        { error: "AI service unavailable", code: "AI_503" },
        { status: 503 }
      );
    }
  }

  const missionLog: MissionLog = {
    ...missionResult,
    id: crypto.randomUUID(),
    timestamp: Date.now(),
    query,
  };

  // Persist threat mission log to server database
  await saveMission(missionLog);

  return NextResponse.json({ success: true, data: missionLog });
}
// EOF: src/app/api/analyze/route.ts
