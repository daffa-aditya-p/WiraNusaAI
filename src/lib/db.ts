import fs from "fs/promises";
import path from "path";
import type { UserProfile, MissionLog } from "@/types";

interface DbSchema {
  profiles: UserProfile[];
  missionLogs: MissionLog[];
}

const DB_FILE_PATH = path.join(process.cwd(), "db.json");

async function initDb(): Promise<DbSchema> {
  const defaultDb: DbSchema = {
    profiles: [],
    missionLogs: [],
  };

  try {
    await fs.access(DB_FILE_PATH);
    const content = await fs.readFile(DB_FILE_PATH, "utf-8");
    if (!content.trim()) {
      await fs.writeFile(DB_FILE_PATH, JSON.stringify(defaultDb, null, 2), "utf-8");
      return defaultDb;
    }
    return JSON.parse(content) as DbSchema;
  } catch {
    // If access fails or file doesn't exist, create it
    await fs.writeFile(DB_FILE_PATH, JSON.stringify(defaultDb, null, 2), "utf-8");
    return defaultDb;
  }
}

export async function readDb(): Promise<DbSchema> {
  return initDb();
}

export async function writeDb(data: DbSchema): Promise<void> {
  await fs.writeFile(DB_FILE_PATH, JSON.stringify(data, null, 2), "utf-8");
}

export async function getProfile(username: string): Promise<UserProfile | null> {
  const db = await readDb();
  const lowerUsername = username.toLowerCase().trim();
  const profile = db.profiles.find((p) => p.username.toLowerCase().trim() === lowerUsername);
  return profile || null;
}

export async function saveProfile(profile: UserProfile): Promise<void> {
  const db = await readDb();
  const lowerUsername = profile.username.toLowerCase().trim();
  const existingIdx = db.profiles.findIndex((p) => p.username.toLowerCase().trim() === lowerUsername);

  if (existingIdx !== -1) {
    db.profiles[existingIdx] = profile;
  } else {
    db.profiles.push(profile);
  }

  await writeDb(db);
}

export async function getMissions(): Promise<MissionLog[]> {
  const db = await readDb();
  return db.missionLogs;
}

export async function saveMission(mission: MissionLog): Promise<void> {
  const db = await readDb();
  // Keep up to 50 logs, newest first
  db.missionLogs = [mission, ...db.missionLogs].slice(0, 50);
  await writeDb(db);
}
// EOF: src/lib/db.ts
