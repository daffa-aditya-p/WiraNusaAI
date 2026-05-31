"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useAppStore, useProfile, useMissionLogs } from "@/store/useAppStore";
import {
  MALE_SKINS,
  FEMALE_SKINS,
  type MissionLog,
  type SkinDef,
} from "@/types";
import CommandMap from "@/components/CommandMap";
import ErrorBanner from "@/components/ErrorBanner";
import XPBar from "@/components/XPBar";

const THREAT_COLORS: Record<string, string> = {
  CRITICAL: "text-rose-500 border-rose-500/30 bg-rose-500/10",
  HIGH: "text-amber-500 border-amber-500/30 bg-amber-500/10",
  MEDIUM: "text-emerald-500 border-emerald-500/30 bg-emerald-500/10",
  LOW: "text-blue-500 border-blue-500/30 bg-blue-500/10",
};

const THREAT_BG_GLOW: Record<string, string> = {
  CRITICAL: "shadow-[0_0_15px_rgba(244,63,94,0.15)] border-rose-500/30",
  HIGH: "shadow-[0_0_15px_rgba(245,158,11,0.15)] border-amber-500/30",
  MEDIUM: "shadow-[0_0_15px_rgba(16,185,129,0.15)] border-emerald-500/30",
  LOW: "shadow-[0_0_15px_rgba(99,102,241,0.15)] border-blue-500/30",
};

function getRelativeTime(timestamp: number): string {
  const diff = Math.floor((Date.now() - timestamp) / 1000);
  if (diff < 60) return `${diff}s lalu`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m lalu`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}j lalu`;
  return `${Math.floor(diff / 86400)}h lalu`;
}

function getSkinEmoji(skinId: string, gender: string): string {
  const allSkins: SkinDef[] =
    gender === "male" ? MALE_SKINS : FEMALE_SKINS;
  const skin = allSkins.find((s) => s.id === skinId);
  return skin?.emoji ?? "👤";
}

// 8-bit synthesized Sound Effect Generator (Web Audio API kustom - 100% Client-Side)
function playRadarBeep(frequency = 900, type: OscillatorType = "sine", volume = 0.05): void {
  try {
    const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(frequency, ctx.currentTime);

    // Exponential Decay filter
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.3);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.35);
  } catch {
    // Ignore autoplay browser policies
  }
}

// Speech Synthesis Alarm Alert (Speech Synthesizer)
function speakThreatAlarm(region: string, agency: string, threatLevel: string): void {
  try {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel(); // Stop active voices immediately

    const message = `Attention operator. ${threatLevel} alert verified in ${region}. Recommended countermeasure is delegating taskforce to ${agency}.`;
    const utterance = new SpeechSynthesisUtterance(message);
    utterance.lang = "en-US";
    utterance.rate = 0.98; // Command pace
    utterance.pitch = 0.85; // Low command tone

    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore speech errors
  }
}

export default function DashboardPage(): React.JSX.Element | null {
  const router = useRouter();
  const profile = useProfile();
  const missionLogs = useMissionLogs();
  const addMissionLog = useAppStore((s) => s.addMissionLog);
  const addXP = useAppStore((s) => s.addXP);
  const clearProfile = useAppStore((s) => s.clearProfile);

  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [selectedMission, setSelectedMission] = useState<MissionLog | null>(
    null
  );
  const [mounted, setMounted] = useState(false);

  // Search & Filter state variables
  const [filterSeverity, setFilterSeverity] = useState<string>("ALL");
  const [filterAgency, setFilterAgency] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Hydration guard & Server DB Initial Fetching
  useEffect(() => {
    setMounted(true);

    async function loadMissionsFromServer(): Promise<void> {
      try {
        const res = await fetch("/api/missions");
        if (res.ok) {
          const json = await res.json();
          if (json.success && Array.isArray(json.data)) {
            // Update Zustand store directly
            useAppStore.setState({ missionLogs: json.data });
          }
        }
      } catch {
        // Fallback to Zustand persisted localStorage
      }
    }

    void loadMissionsFromServer();
  }, []);

  // Redirect if no profile
  useEffect(() => {
    if (mounted && !profile.username) {
      router.replace("/auth/select-avatar");
    }
  }, [mounted, profile.username, router]);

  // Live clock
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Submit threat analysis
  const handleSubmit = useCallback(async (queryText?: string): Promise<void> => {
    const targetQuery = queryText || inputValue.trim();
    if (!targetQuery || isLoading) return;
    setIsLoading(true);
    setError(null);
    playRadarBeep(520, "triangle", 0.08); // Lower pulse for command dispatch

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: targetQuery }),
      });
      const json = await res.json();

      if (!res.ok) {
        setError(json.error || "Gagal memproses ancaman");
        return;
      }

      const logData = json.data as MissionLog;
      addMissionLog(logData);
      addXP(logData.xp_reward);
      setInputValue("");
      setSelectedMission(logData); // automatically open details

      // Play synthesized alarms and robot speech readouts
      playRadarBeep(1100, "sine", 0.06);
      speakThreatAlarm(logData.affected_region, logData.recommended_agency, logData.threat_level);
    } catch {
      setError("Gagal menghubungkan sistem ke AI Core");
    } finally {
      setIsLoading(false);
    }
  }, [inputValue, isLoading, addMissionLog, addXP]);

  // Node click handler
  const handleNodeClick = useCallback((log: MissionLog): void => {
    setSelectedMission(log);
    playRadarBeep(980, "sine", 0.04); // Tactical click feedback
    speakThreatAlarm(log.affected_region, log.recommended_agency, log.threat_level);
  }, []);

  const handleDisconnect = (): void => {
    playRadarBeep(330, "sawtooth", 0.05); // Shutting down sound
    clearProfile();
    router.push("/auth/select-avatar");
  };

  // Scenario Simulator dispatch
  const handleSimulateScenario = (scenarioType: string): void => {
    let query = "";
    if (scenarioType === "cyber") {
      query = "Terdeteksi aktivitas malware pemeras di pusat server finansial OJK Jakarta Pusat, mematikan jaringan bank nasional.";
    } else if (scenarioType === "megathrust") {
      query = "Peringatan dini gempa gempa berkekuatan 8.4 SR di lepas pantai selatan Jawa Barat, berpotensi memicu gelombang tsunami tinggi.";
    } else if (scenarioType === "volcano") {
      query = "Gunung Sinabung di Sumatra Utara mengalami erupsi vulkanik berskala besar, memuntahkan abu panas sejauh 15 kilometer.";
    } else {
      query = "Penyebaran wabah infeksi virus misterius melanda klaster perumahan padat di Surabaya, Jawa Timur, butuh tindakan karantina medis.";
    }

    setInputValue(query);
    void handleSubmit(query);
  };

  // Filter and search computation (memoized)
  const filteredMissions = useMemo(() => {
    return missionLogs.filter((log) => {
      const matchesSeverity = filterSeverity === "ALL" || log.threat_level === filterSeverity;
      const matchesAgency = filterAgency === "ALL" || log.recommended_agency === filterAgency;
      
      const searchLower = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !searchLower ||
        log.affected_region.toLowerCase().includes(searchLower) ||
        log.recommended_agency.toLowerCase().includes(searchLower) ||
        log.query.toLowerCase().includes(searchLower);

      return matchesSeverity && matchesAgency && matchesSearch;
    });
  }, [missionLogs, filterSeverity, filterAgency, searchQuery]);

  if (!mounted || !profile.username) {
    return null;
  }

  const skinEmoji = getSkinEmoji(profile.selectedSkin, profile.gender);

  return (
    <div className="relative min-h-screen w-full bg-slate-950 cyber-grid scanlines-overlay flex flex-col p-4 md:p-6 overflow-x-hidden font-sans">
      
      {/* Background radial overlay */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[400px] rounded-full bg-emerald-500/5 blur-[120px] pointer-events-none" />

      {/* ================= HEADER PANEL ================= */}
      <header className="relative w-full tech-panel rounded-lg border border-emerald-500/25 bg-slate-950/70 p-4 mb-6 flex flex-col md:flex-row justify-between items-center gap-4 shadow-[0_0_20px_rgba(16,185,129,0.05)]">
        {/* Ticker Title */}
        <div className="flex items-center gap-3">
          <div className="w-3.5 h-3.5 rounded-full bg-emerald-500 animate-pulse relative">
            <span className="absolute inset-0 rounded-full bg-emerald-500 animate-ping opacity-75" />
          </div>
          <div>
            <span className="text-[10px] font-mono text-emerald-500 uppercase tracking-widest block font-bold leading-none mb-1">
              [ SECURE NODE: ID-CMD_HQ_01 ]
            </span>
            <h1 className="text-lg md:text-xl font-black text-slate-100 uppercase tracking-widest font-sans animate-text-glitch">
              WiraNusa AI Command Center
            </h1>
          </div>
        </div>

        {/* Global Technical status ticker */}
        <div className="hidden lg:block w-72 overflow-hidden bg-slate-900/90 border border-emerald-500/10 px-3 py-1.5 rounded font-mono text-[10px] text-emerald-400/80">
          <div className="inline-block whitespace-nowrap animate-[marquee_20s_linear_infinite]">
            📡 SAT_LINK: ACTIVE // D-DEFENSE LEVEL: OPTIMAL // RADAR GRID COORDINATES: LOADED // GEMINI_AI_CORE: ONLINE // 
          </div>
          <style>{`
            @keyframes marquee {
              0% { transform: translateX(100%); }
              100% { transform: translateX(-100%); }
            }
          `}</style>
        </div>

        {/* Action / Timing info */}
        <div className="flex items-center gap-4">
          <div className="text-right">
            <span className="text-[10px] font-mono text-slate-500 block leading-none mb-1">LIVE ATOMIC TIME (WIB)</span>
            <span className="font-mono text-xs md:text-sm text-emerald-400 font-bold bg-slate-900 px-2.5 py-1 rounded border border-emerald-500/10">
              {currentTime.toLocaleString("id-ID", {
                dateStyle: "medium",
                timeStyle: "medium",
              })}
            </span>
          </div>

          <button
            onClick={handleDisconnect}
            className="px-3 py-1.5 border border-rose-500/30 bg-rose-500/10 text-rose-400 font-mono text-[10px] font-bold rounded uppercase tracking-wider hover:bg-rose-500 hover:text-slate-950 cursor-pointer transition-all duration-200"
          >
            DISCONNECT
          </button>
        </div>
      </header>

      {/* ================= MAIN COLUMN LAYOUT ================= */}
      <main className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start w-full">
        
        {/* Left Column - Tactical Operator Dossier & Real-time Scenario Simulator */}
        <section className="col-span-12 xl:col-span-3 flex flex-col gap-6">
          
          {/* Operator Dossier card */}
          <div className="relative tech-panel rounded-lg border border-emerald-500/25 bg-slate-950/70 p-5 flex flex-col items-center gap-5 shadow-[0_0_20px_rgba(16,185,129,0.05)]">
            <div className="absolute top-3 right-3 font-mono text-[9px] text-slate-600">DOSSIER // CR-01</div>
            
            {/* Operator Avatar Hologram frame */}
            <div className="relative w-36 h-36 flex items-center justify-center mt-3">
              <div className="absolute inset-0 rounded-full border border-dashed border-emerald-500/20 animate-[spin_20s_linear_infinite]" />
              <div className="absolute inset-2 rounded-full border border-emerald-500/10 animate-[spin_10s_linear_infinite_reverse]" />
              <div className="absolute inset-4 rounded-full bg-radial from-emerald-500/5 to-transparent opacity-80" />
              
              <span className="text-7xl z-10 filter drop-shadow-[0_0_12px_rgba(16,185,129,0.4)]">
                {skinEmoji}
              </span>

              {/* Glowing blinking corner elements */}
              <div className="absolute -top-1 -left-1 w-3.5 h-3.5 border-t-2 border-l-2 border-emerald-400" />
              <div className="absolute -top-1 -right-1 w-3.5 h-3.5 border-t-2 border-r-2 border-emerald-400" />
              <div className="absolute -bottom-1 -left-1 w-3.5 h-3.5 border-b-2 border-l-2 border-emerald-400" />
              <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 border-b-2 border-r-2 border-emerald-400" />
            </div>

            {/* Operator profile details */}
            <div className="w-full text-center border-t border-b border-emerald-500/10 py-3">
              <h2 className="text-lg font-black text-slate-100 uppercase tracking-widest font-sans">
                {profile.username}
              </h2>
              <p className="text-[10px] font-mono text-emerald-400/80 uppercase tracking-widest mt-1">
                OPERATOR CLEARANCE ID: #{profile.passwordHash.substring(7, 15).toUpperCase()}
              </p>
            </div>

            {/* Tactical XP Progress Bar */}
            <div className="w-full">
              <span className="text-[10px] font-mono text-slate-500 block uppercase tracking-widest mb-2 text-left">
                [+] operational level
              </span>
              <XPBar />
            </div>

            {/* Active duty indicator */}
            <div className="w-full flex items-center justify-center gap-2.5 bg-emerald-500/10 border border-emerald-500/20 py-2.5 rounded text-[11px] font-mono font-bold text-emerald-400 tracking-widest uppercase">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              ACTIVE DUTY CLEARANCE
            </div>
          </div>

          {/* Real-time Tactical Scenario Simulator (Juara 1 Core Feature) */}
          <div className="relative tech-panel rounded-lg border border-emerald-500/25 bg-slate-950/70 p-5 shadow-[0_0_20px_rgba(16,185,129,0.05)]">
            <div className="absolute top-3 right-3 font-mono text-[9px] text-emerald-500/60">SIM // v1.2</div>
            <h3 className="text-xs font-black text-emerald-400/90 font-mono uppercase tracking-widest border-b border-emerald-500/10 pb-2.5 mb-3.5">
              🎭 SCENARIO SIMULATOR
            </h3>
            <p className="text-[10px] font-mono text-slate-500 mb-4 leading-relaxed uppercase">
              Picu simulasi bencana / krisis nasional di bawah ini untuk mendemonstrasikan respon mitigasi taktis AI.
            </p>

            <div className="flex flex-col gap-2.5">
              <button
                onClick={() => handleSimulateScenario("cyber")}
                className="w-full py-2 bg-slate-900 hover:bg-emerald-500/10 border border-emerald-500/10 hover:border-emerald-500/35 text-slate-300 hover:text-emerald-400 font-mono text-[10px] font-bold rounded uppercase text-left pl-3 cursor-pointer transition-all duration-200"
              >
                🚨 SIMULASI SERANGAN SIBER
              </button>
              <button
                onClick={() => handleSimulateScenario("megathrust")}
                className="w-full py-2 bg-slate-900 hover:bg-emerald-500/10 border border-emerald-500/10 hover:border-emerald-500/35 text-slate-300 hover:text-emerald-400 font-mono text-[10px] font-bold rounded uppercase text-left pl-3 cursor-pointer transition-all duration-200"
              >
                🌊 SIMULASI GEMPA MEGATHRUST
              </button>
              <button
                onClick={() => handleSimulateScenario("volcano")}
                className="w-full py-2 bg-slate-900 hover:bg-emerald-500/10 border border-emerald-500/10 hover:border-emerald-500/35 text-slate-300 hover:text-emerald-400 font-mono text-[10px] font-bold rounded uppercase text-left pl-3 cursor-pointer transition-all duration-200"
              >
                🌋 ERUPSI ABU VULKANIK
              </button>
              <button
                onClick={() => handleSimulateScenario("medical")}
                className="w-full py-2 bg-slate-900 hover:bg-emerald-500/10 border border-emerald-500/10 hover:border-emerald-500/35 text-slate-300 hover:text-emerald-400 font-mono text-[10px] font-bold rounded uppercase text-left pl-3 cursor-pointer transition-all duration-200"
              >
                🦠 PENYEKATAN KLUSTER MEDIS
              </button>
            </div>
          </div>
        </section>

        {/* Center Column - Map and Analysis Command Console */}
        <section className="col-span-12 xl:col-span-6 flex flex-col gap-6">
          
          {/* Tactical Radar Screen */}
          <div className="relative tech-panel rounded-lg border border-emerald-500/25 bg-slate-950/70 p-4 shadow-[0_0_25px_rgba(16,185,129,0.05)]">
            <div className="flex justify-between items-center border-b border-emerald-500/10 pb-3 mb-3.5">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                <span className="text-[10px] font-mono font-black text-emerald-400 uppercase tracking-widest">
                  GEOSPATIAL TAC_RADAR NETWORK
                </span>
              </div>
              <span className="text-[9px] font-mono text-slate-500">INDONESIA ARCHIPELAGO SECTOR</span>
            </div>
            
            {/* Map Container */}
            <div className="relative w-full border border-emerald-500/10 rounded overflow-hidden bg-slate-950/80 p-1.5">
              <CommandMap
                missions={filteredMissions} // Pass filtered list to radar map dynamically
                onNodeClick={handleNodeClick}
              />
            </div>
          </div>

          {/* Selected Crisis node details overlay */}
          {selectedMission && (
            <div
              id="mission-detail-panel"
              className={`relative tech-panel-danger rounded-lg border border-rose-500/25 p-5 shadow-lg animate-[fadeIn_300ms_ease]`}
            >
              {/* Corner tech decors */}
              <div className="absolute top-3 right-3 font-mono text-[9px] text-rose-500/70">THREAT_INTEL // #{selectedMission.id.substring(0, 8).toUpperCase()}</div>

              <div className="flex justify-between items-center border-b border-rose-500/10 pb-3 mb-3.5">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
                  <h3 className="text-xs font-black text-rose-500 uppercase tracking-widest font-mono">
                    INFORMASI KRISIS TERINTEGRASI
                  </h3>
                </div>
                <button
                  id="close-detail-btn"
                  onClick={() => setSelectedMission(null)}
                  className="bg-transparent border-none text-rose-500/60 hover:text-rose-400 cursor-pointer font-bold font-mono text-sm leading-none"
                >
                  ✕ CLOSE
                </button>
              </div>

              {/* Data readouts */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono text-slate-300">
                <div className="bg-slate-950/50 border border-slate-900 p-3 rounded">
                  <span className="text-slate-500 block uppercase tracking-wider text-[9px] mb-1">AFFECTED SECTOR (PROVINSI)</span>
                  <span className="text-sm font-bold text-slate-200">{selectedMission.affected_region}</span>
                </div>
                <div className="bg-slate-950/50 border border-slate-900 p-3 rounded">
                  <span className="text-slate-500 block uppercase tracking-wider text-[9px] mb-1">RECOMMENDED TASK FORCE</span>
                  <span className="text-sm font-bold text-emerald-400">{selectedMission.recommended_agency}</span>
                </div>
                <div className="bg-slate-950/50 border border-slate-900 p-3 rounded">
                  <span className="text-slate-500 block uppercase tracking-wider text-[9px] mb-1">ALERT LEVEL SEVERITY</span>
                  <span className={`text-sm font-bold uppercase ${selectedMission.threat_level === "CRITICAL" ? "text-rose-500" : "text-amber-500"}`}>
                    {selectedMission.threat_level}
                  </span>
                </div>
                <div className="bg-slate-950/50 border border-slate-900 p-3 rounded">
                  <span className="text-slate-500 block uppercase tracking-wider text-[9px] mb-1">TACTICAL REWARDS GRANTED</span>
                  <span className="text-sm font-bold text-amber-400">+{selectedMission.xp_reward} XP</span>
                </div>

                <div className="col-span-1 md:col-span-2 bg-slate-950/50 border border-slate-900 p-3 rounded">
                  <span className="text-slate-500 block uppercase tracking-wider text-[9px] mb-1">OPERATIONAL BLUEPRINT / STRATEGY TACTIC</span>
                  <p className="text-slate-200 leading-relaxed text-xs">
                    {selectedMission.tactic_blueprint}
                  </p>
                </div>
                
                <div className="col-span-1 md:col-span-2 bg-slate-950/50 border border-slate-900 p-3 rounded">
                  <span className="text-slate-500 block uppercase tracking-wider text-[9px] mb-1">OPERATOR ORIGINAL QUERY INPUT</span>
                  <p className="text-slate-400 italic text-[11px]">
                    &quot;{selectedMission.query}&quot;
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Crisis Input Terminal Console */}
          <div className="relative tech-panel rounded-lg border border-emerald-500/25 bg-slate-950/70 p-5 shadow-[0_0_20px_rgba(16,185,129,0.05)]">
            <span className="text-[10px] font-mono text-slate-500 block uppercase tracking-widest mb-2.5">
              [+] crisis alert assessment console
            </span>

            <textarea
              id="crisis-input"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Laporkan situasi krisis secara detail (contoh: Gempa bumi berkekuatan 6.2 SR melanda Banda Aceh, memicu potensi tsunami dan kepanikan warga...)"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void handleSubmit();
                }
              }}
              className="w-full min-h-[90px] p-3.5 bg-slate-950 border border-emerald-500/20 rounded text-slate-200 text-sm font-mono placeholder-slate-700 focus:border-emerald-500 focus:shadow-[0_0_15px_rgba(16,185,129,0.15)] transition-all duration-300 resize-none leading-relaxed"
            />

            <button
              id="analyze-btn"
              onClick={() => void handleSubmit()}
              disabled={!inputValue.trim() || isLoading}
              className={`w-full mt-3.5 py-4 rounded font-black font-sans tracking-widest uppercase transition-all duration-300 flex items-center justify-center gap-2.5 ${
                inputValue.trim() && !isLoading
                  ? "bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-[0_0_25px_rgba(16,185,129,0.35)] cursor-pointer"
                  : "bg-slate-900 border border-slate-800 text-slate-600 cursor-not-allowed"
              }`}
            >
              {isLoading ? (
                <>
                  <span className="w-4 h-4 border-2 border-slate-950/30 border-t-slate-950 rounded-full animate-spin" />
                  EVALUATING NATIONAL INTEL...
                </>
              ) : (
                "⚡ EVALUATE NATIONAL RESILIENCE"
              )}
            </button>

            {error && (
              <ErrorBanner
                message={error}
                onDismiss={() => setError(null)}
              />
            )}
          </div>
          
        </section>

        {/* Right Column - Threat Database Intelligence Log with Custom Filters */}
        <section className="col-span-12 xl:col-span-3 flex flex-col gap-6">
          <div className="relative tech-panel rounded-lg border border-emerald-500/25 bg-slate-950/70 p-5 shadow-[0_0_20px_rgba(16,185,129,0.05)]">
            
            <h2
              id="mission-log-header"
              className="text-xs font-black text-emerald-400/80 font-mono uppercase tracking-widest border-b border-emerald-500/10 pb-3 mb-4 flex items-center gap-2"
            >
              📑 THREAT INTEL DATABASE ARSIV
            </h2>

            {/* Tactical Interactive Filters Panel (Juara 1 Feature) */}
            <div className="flex flex-col gap-3 bg-slate-950 border border-emerald-500/15 p-3 rounded mb-4 font-mono text-[9.5px]">
              
              {/* Search box */}
              <div className="flex flex-col gap-1">
                <span className="text-slate-500 uppercase font-black">[+] SEARCH QUERY</span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari wilayah/agensi..."
                  className="w-full bg-slate-900 border border-emerald-500/10 text-slate-200 px-2 py-1 rounded placeholder-slate-700 text-[10px]"
                />
              </div>

              {/* Severity filter */}
              <div className="flex justify-between items-center gap-2">
                <span className="text-slate-500 uppercase font-black">SEVERITY:</span>
                <select
                  value={filterSeverity}
                  onChange={(e) => setFilterSeverity(e.target.value)}
                  className="bg-slate-900 border border-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded text-[9.5px]"
                >
                  <option value="ALL">ALL LEVELS</option>
                  <option value="CRITICAL">CRITICAL</option>
                  <option value="HIGH">HIGH</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="LOW">LOW</option>
                </select>
              </div>

              {/* Agency filter */}
              <div className="flex justify-between items-center gap-2">
                <span className="text-slate-500 uppercase font-black">TASKFORCE:</span>
                <select
                  value={filterAgency}
                  onChange={(e) => setFilterAgency(e.target.value)}
                  className="bg-slate-900 border border-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded text-[9.5px]"
                >
                  <option value="ALL">ALL AGENCIES</option>
                  <option value="BNPB">BNPB</option>
                  <option value="BMKG">BMKG</option>
                  <option value="POLRI">POLRI</option>
                  <option value="KEMENKES">KEMENKES</option>
                </select>
              </div>

            </div>

            {filteredMissions.length === 0 ? (
              <div
                id="empty-log-message"
                className="flex flex-col items-center justify-center py-12 text-center text-slate-600 font-mono text-xs gap-3 border border-dashed border-emerald-500/10 rounded-md"
              >
                <span>🛰</span>
                <span>DATA KOSONG // MENUNGGU INPUT OPERATOR</span>
              </div>
            ) : (
              <div className="flex flex-col gap-3.5 max-h-[420px] overflow-y-auto pr-1.5 tactical-scroll">
                {filteredMissions.map((log) => {
                  const isSelected = selectedMission?.id === log.id;
                  const threatClass = THREAT_COLORS[log.threat_level] || "";
                  const glowClass = THREAT_BG_GLOW[log.threat_level] || "";

                  return (
                    <div
                      key={log.id}
                      id={`mission-card-${log.id}`}
                      onClick={() => handleNodeClick(log)}
                      onMouseEnter={() => playRadarBeep(1400, "sine", 0.015)} // Micro-feedback sonar sound on hover
                      className={`relative p-3.5 rounded border text-xs font-mono transition-all duration-300 cursor-pointer ${
                        isSelected
                          ? `bg-slate-900 border-l-4 ${glowClass}`
                          : "bg-slate-950/90 border-emerald-500/5 hover:border-emerald-500/20 hover:bg-slate-900/50"
                      }`}
                    >
                      {/* Alert Header Badge row */}
                      <div className="flex items-center justify-between gap-1.5 mb-2">
                        <span
                          className={`text-[8.5px] font-black font-mono border px-1.5 py-0.5 rounded ${threatClass}`}
                        >
                          {log.threat_level}
                        </span>
                        
                        <span className="text-[10px] font-black text-slate-200 leading-none truncate max-w-[80px]">
                          {log.affected_region}
                        </span>
                        
                        <span className="text-[8.5px] text-emerald-400 font-bold border border-emerald-500/10 bg-emerald-500/5 px-1.5 py-0.5 rounded">
                          {log.recommended_agency}
                        </span>
                      </div>

                      {/* Small text description */}
                      <p className="text-[10px] text-slate-500 leading-normal line-clamp-2 my-2 italic">
                        &quot;{log.query}&quot;
                      </p>

                      {/* Score / rewards */}
                      <div className="flex justify-between items-center border-t border-slate-900 pt-2 mt-1.5 text-[9px] text-slate-600">
                        <span className="font-black text-amber-500">
                          +{log.xp_reward} XP
                        </span>
                        <span>
                          {getRelativeTime(log.timestamp)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            
          </div>
        </section>

      </main>

    </div>
  );
}
// EOF: src/app/dashboard/page.tsx
