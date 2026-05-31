import { NextResponse } from "next/server";
import crypto from "crypto";
import { getProfile, saveProfile } from "@/lib/db";
import type { UserProfile } from "@/types";

// Bulletproof native crypto hashing to prevent Next.js Turbopack/Event Loop hangs
function hashPassword(password: string): string {
  return crypto
    .createHash("sha256")
    .update(password + "_wiranusa_security_salt_2026")
    .digest("hex");
}

export async function POST(req: Request): Promise<NextResponse> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { username, password, gender, selectedSkin } = body as Record<string, string>;

  if (!username || username.trim().length < 3) {
    return NextResponse.json({ error: "Nama sandi minimal 3 karakter" }, { status: 400 });
  }
  if (!password || password.length < 6) {
    return NextResponse.json({ error: "Password minimal 6 karakter" }, { status: 400 });
  }

  const normalizedUser = username.trim();
  const existing = await getProfile(normalizedUser);

  if (existing) {
    // Authenticate existing Operator using high-performance native crypto
    const targetHash = hashPassword(password);
    if (existing.passwordHash !== targetHash) {
      return NextResponse.json(
        { error: "Kombinasi password operator tidak valid" },
        { status: 401 }
      );
    }
    return NextResponse.json({
      success: true,
      profile: existing,
      message: "Clearance approved. Operator active.",
    });
  }

  // Create and register new Operator profile with secure native hashing
  const passwordHash = hashPassword(password);
  const newProfile: UserProfile = {
    username: normalizedUser,
    passwordHash,
    gender: (gender as "male" | "female") || "male",
    selectedSkin: selectedSkin || "",
    userLevel: 1,
    totalXP: 0,
  };

  await saveProfile(newProfile);
  return NextResponse.json({
    success: true,
    profile: newProfile,
    message: "Enlistment successful. Profile initialized.",
  });
}
// EOF: src/app/api/auth/register/route.ts
