import { z } from "zod";

export const CoordinateSchema = z.object({
  x: z.number().min(0).max(800),
  y: z.number().min(0).max(400),
});

export const MissionResultSchema = z.object({
  threat_level: z.enum(["CRITICAL", "HIGH", "MEDIUM", "LOW"]),
  tactic_blueprint: z.string(),
  affected_region: z.string(),
  recommended_agency: z.enum(["BNPB", "BMKG", "POLRI", "KEMENKES"]),
  xp_reward: z.number().min(50).max(250),
  coordinate: CoordinateSchema,
});

export const AnalyzeRequestSchema = z.object({
  query: z.string().min(10).max(500),
});
// EOF: src/lib/zodSchemas.ts
