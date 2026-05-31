import { NextResponse } from "next/server";
import { getMissions } from "@/lib/db";

export async function GET(): Promise<NextResponse> {
  try {
    const missions = await getMissions();
    return NextResponse.json({ success: true, data: missions });
  } catch {
    return NextResponse.json(
      { error: "Failed to retrieve threat archives" },
      { status: 500 }
    );
  }
}
// EOF: src/app/api/missions/route.ts
