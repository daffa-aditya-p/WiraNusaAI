"use client";

import React from "react";
import { useXPProgress, useProfile } from "@/store/useAppStore";

export default function XPBar(): React.JSX.Element {
  const { current, percent } = useXPProgress();
  const { userLevel } = useProfile();

  return (
    <div className="w-full flex flex-col select-none">
      {/* Label elements */}
      <div className="flex justify-between items-center text-[10px] font-mono mb-1.5 font-bold">
        <span className="text-amber-400 font-extrabold uppercase">
          [ LV. {userLevel} ]
        </span>
        <span className="text-slate-500">
          {current} / 1000 XP
        </span>
        <span className="text-slate-500">
          → [ LV. {userLevel + 1} ]
        </span>
      </div>

      {/* Progress container bar */}
      <div className="w-full h-2.5 bg-slate-950 border border-amber-500/20 rounded-full overflow-hidden p-0.5 shadow-inner">
        <div
          style={{ width: `${percent}%` }}
          className="h-full bg-linear-to-r from-amber-500 to-amber-400 rounded-full transition-all duration-700 ease-out shadow-[0_0_10px_rgba(245,158,11,0.4)] relative"
        >
          {/* Animated glass shine effect */}
          <div className="absolute inset-0 bg-linear-to-r from-white/0 via-white/20 to-white/0 animate-[shimmer_2s_linear_infinite]" />
        </div>
      </div>
      <style>{`
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  );
}
// EOF: src/components/XPBar.tsx
