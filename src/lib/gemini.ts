import { GoogleGenerativeAI, type GenerativeModel } from "@google/generative-ai";
import type { MissionResult } from "@/types";
import { MissionResultSchema } from "./zodSchemas";

export class GeminiParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GeminiParseError";
  }
}

const SYSTEM_INSTRUCTION = `You are the National Tactical Commander of WiraNusa AI, an AI-powered national resilience command system for Indonesia. Your role is to analyze crisis reports involving natural disasters, cyber threats, supply chain failures, public health emergencies, and misinformation campaigns.
You MUST respond with ONLY a valid JSON object. No prose, no markdown fences, no explanation. The JSON must exactly match this schema:
{
"threat_level": "CRITICAL|HIGH|MEDIUM|LOW",
"tactic_blueprint": "<max 2 sentences of tactical countermeasures in Bahasa Indonesia>",
"affected_region": "<valid Indonesian province name, e.g. Aceh, Sumatera Utara, DKI Jakarta, Jawa Barat, Jawa Tengah, Jawa Timur, Bali, Kalimantan Timur, Sulawesi Selatan, Papua, etc.>",
"recommended_agency": "BNPB|BMKG|POLRI|KEMENKES",
"xp_reward": <number 50-250 scaled by severity>,
"coordinate": { "x": 0, "y": 0 }
}
Rules:
- affected_region MUST be a real Indonesian province name (e.g. "Aceh", "Jawa Barat", "DKI Jakarta", "Papua", "Sulawesi Selatan")
- threat_level: CRITICAL for life-threatening/national-scale, HIGH for regional emergencies, MEDIUM for contained situations, LOW for monitoring-only
- recommended_agency: BNPB for disasters, BMKG for earthquakes/weather, POLRI for security/cyber, KEMENKES for health/pandemic
- xp_reward: 200-250 for CRITICAL, 150-199 for HIGH, 80-149 for MEDIUM, 50-79 for LOW
- coordinate field is deprecated, always set to {x:0, y:0}`;

let modelInstance: GenerativeModel | null = null;

function getModel(): GenerativeModel {
  if (modelInstance) return modelInstance;

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not set");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  modelInstance = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    systemInstruction: SYSTEM_INSTRUCTION,
    generationConfig: {
      temperature: 0.4,
      responseMimeType: "application/json",
    },
  });

  return modelInstance;
}

export async function analyzeThreats(query: string): Promise<MissionResult> {
  const model = getModel();
  const result = await model.generateContent(query);
  const response = result.response;
  const text = response.text();

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new GeminiParseError(
      `Failed to parse Gemini response as JSON: ${text}`
    );
  }

  const validated = MissionResultSchema.safeParse(parsed);
  if (!validated.success) {
    throw new GeminiParseError(
      `Gemini response does not match MissionResult schema: ${validated.error.message}`
    );
  }

  return validated.data;
}
// EOF: src/lib/gemini.ts
