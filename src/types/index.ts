export type ThreatLevel = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
export type Agency = "BNPB" | "BMKG" | "POLRI" | "KEMENKES";
export type Gender = "male" | "female";

export interface Coordinate {
  x: number;
  y: number;
} // canvas: 0–800, 0–400

export interface MissionResult {
  threat_level: ThreatLevel;
  tactic_blueprint: string; // max 2 sentences
  affected_region: string; // Indonesian province name
  recommended_agency: Agency;
  xp_reward: number; // 50–250 inclusive
  coordinate: Coordinate;
}

export interface MissionLog extends MissionResult {
  id: string;
  timestamp: number;
  query: string;
}

export interface SkinDef {
  id: string;
  label: string;
  emoji: string;
}

export interface UserProfile {
  username: string;
  passwordHash: string; // bcryptjs hash, never store plaintext
  gender: Gender;
  selectedSkin: string; // SkinDef.id
  userLevel: number; // starts at 1
  totalXP: number; // starts at 0
}

export interface AppState extends UserProfile {
  missionLogs: MissionLog[]; // max 20, newest first
}

export const MALE_SKINS: SkinDef[] = [
  { id: "wira-tech", label: "Wira Teknologi", emoji: "🧑‍🚀" },
  { id: "gatotkaca", label: "Gatotkaca Infra", emoji: "🤖" },
  { id: "rimba", label: "Rimba Guardian", emoji: "🤠" },
  { id: "satriya", label: "Satriya Cyber", emoji: "🥷" },
  { id: "arsitek", label: "Arsitek Surya", emoji: "🧙‍♂️" },
];

export const FEMALE_SKINS: SkinDef[] = [
  { id: "srikandi", label: "Srikandi Medis", emoji: "👩‍⚕️" },
  { id: "dewi-aurora", label: "Dewi Aurora", emoji: "🧝‍♀️" },
  { id: "nusa-ratu", label: "Nusa Ratu", emoji: "👸" },
  { id: "surya-monk", label: "Surya Monk", emoji: "🧘‍♀️" },
  { id: "void-shadow", label: "Void Shadow", emoji: "👤" },
];
// EOF: src/types/index.ts
