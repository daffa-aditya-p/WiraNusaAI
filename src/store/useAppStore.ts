"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useShallow } from "zustand/react/shallow";
import type { AppState, MissionLog, UserProfile } from "@/types";

interface AppActions {
  setProfile: (profile: Omit<AppState, "missionLogs">) => void;
  addMissionLog: (log: MissionLog) => void;
  addXP: (amount: number) => void;
  clearProfile: () => void;
}

type AppStore = AppState & AppActions;

const initialState: AppState = {
  username: "",
  passwordHash: "",
  gender: "male",
  selectedSkin: "",
  userLevel: 1,
  totalXP: 0,
  missionLogs: [],
};

export const useAppStore = create<AppStore>()(
  persist(
    (set) => ({
      ...initialState,

      setProfile: (profile) =>
        set({
          username: profile.username,
          passwordHash: profile.passwordHash,
          gender: profile.gender,
          selectedSkin: profile.selectedSkin,
          userLevel: profile.userLevel,
          totalXP: profile.totalXP,
        }),

      addMissionLog: (log) =>
        set((state) => ({
          missionLogs: [log, ...state.missionLogs].slice(0, 20),
        })),

      addXP: (amount) =>
        set((state) => {
          const newTotalXP = state.totalXP + amount;
          const newLevel = Math.floor(newTotalXP / 1000) + 1;
          return {
            totalXP: newTotalXP,
            userLevel: newLevel,
          };
        }),

      clearProfile: () => set({ ...initialState }),
    }),
    {
      name: "wiranusa-store",
    }
  )
);

export function useProfile(): UserProfile {
  return useAppStore(
    useShallow((state) => ({
      username: state.username,
      passwordHash: state.passwordHash,
      gender: state.gender,
      selectedSkin: state.selectedSkin,
      userLevel: state.userLevel,
      totalXP: state.totalXP,
    }))
  );
}

export function useMissionLogs(): MissionLog[] {
  return useAppStore((state) => state.missionLogs);
}

export function useXPProgress(): {
  current: number;
  needed: number;
  percent: number;
} {
  return useAppStore(
    useShallow((state) => {
      const current = state.totalXP % 1000;
      const needed = 1000;
      const percent = (current / needed) * 100;
      return { current, needed, percent };
    })
  );
}
// EOF: src/store/useAppStore.ts
