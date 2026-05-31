"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/store/useAppStore";
import {
  MALE_SKINS,
  FEMALE_SKINS,
  type Gender,
  type SkinDef,
} from "@/types";

type Step = 1 | 2 | 3;

export default function SelectAvatarPage(): React.JSX.Element | null {
  const router = useRouter();
  const setProfile = useAppStore((s) => s.setProfile);

  const [step, setStep] = useState<Step>(1);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [gender, setGender] = useState<Gender>("male");
  const [selectedSkin, setSelectedSkin] = useState("");
  const [errors, setErrors] = useState<{
    username?: string;
    password?: string;
  }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const usernameValid = username.trim().length >= 3;
  const passwordValid = password.length >= 6;

  function handleStep1Next(): void {
    const newErrors: { username?: string; password?: string } = {};
    if (!usernameValid) {
      newErrors.username = "Nama sandi minimal 3 karakter";
    }
    if (!passwordValid) {
      newErrors.password = "Password minimal 6 karakter";
    }
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setErrors({});
    setStep(2);
  }

  function handleStep2Next(): void {
    const skins = gender === "male" ? MALE_SKINS : FEMALE_SKINS;
    setSelectedSkin(skins[0].id);
    setStep(3);
  }

  async function handleFinish(): Promise<void> {
    if (!selectedSkin || isSubmitting) return;
    setIsSubmitting(true);
    setErrors({});

    try {
      // Connect directly to server-side authentication and JSON database
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username.trim(),
          password,
          gender,
          selectedSkin,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrors({ username: data.error || "Gagal melakukan registrasi biometrik" });
        setIsSubmitting(false);
        setStep(1); // Redirect back to step 1 to display credentials error
        return;
      }

      setProfile(data.profile);
      router.push("/dashboard");
    } catch {
      setErrors({ username: "Gagal menghubungkan sistem ke basis data server" });
      setIsSubmitting(false);
      setStep(1);
    }
  }

  const skins: SkinDef[] = gender === "male" ? MALE_SKINS : FEMALE_SKINS;
  const activeSkinDef = skins.find((s) => s.id === selectedSkin) || skins[0];

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center bg-slate-950 cyber-grid scanlines-overlay p-4 overflow-hidden select-none">
      {/* Background neon flares */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-emerald-500/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-96 h-96 rounded-full bg-blue-500/5 blur-[120px] pointer-events-none" />

      {/* Main Terminal Container */}
      <div className="relative w-full max-w-4xl tech-panel rounded-lg overflow-hidden border border-emerald-500/30 bg-slate-950/75 shadow-[0_0_50px_rgba(16,185,129,0.1)] p-6 md:p-8 animate-pulse-glow">
        
        {/* Terminal Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-emerald-500/20 pb-4 mb-6 gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
              <h1 className="text-xl md:text-2xl font-black tracking-widest text-emerald-400 font-sans uppercase animate-text-glitch">
                WiraNusa Terminal
              </h1>
            </div>
            <p className="text-xs text-slate-500 font-mono mt-1 uppercase tracking-wider">
              Secure Enlistment Node v2.0.26 · ID-NET_SECURE
            </p>
          </div>
          
          {/* Step Indicator */}
          <div className="flex items-center gap-3 bg-slate-900/90 border border-emerald-500/10 px-4 py-2 rounded font-mono text-xs">
            <span className="text-slate-500">STAGE:</span>
            <div className="flex items-center gap-1.5">
              {([1, 2, 3] as const).map((s) => (
                <div key={s} className="flex items-center">
                  <span
                    className={`px-1.5 py-0.5 rounded font-bold transition-all duration-300 ${
                      s === step
                        ? "bg-emerald-500 text-slate-950 font-black shadow-[0_0_10px_rgba(16,185,129,0.4)]"
                        : s < step
                        ? "text-emerald-500 bg-emerald-500/10"
                        : "text-slate-600 bg-slate-950"
                    }`}
                  >
                    0{s}
                  </span>
                  {s < 3 && <span className="text-slate-700 mx-1">/</span>}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Dynamic Multi-Step layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* LEFT SIDE: Dynamic Tactical Info / Holographic Preview */}
          <div className="lg:col-span-5 flex flex-col justify-center items-center bg-slate-900/40 border border-emerald-500/10 rounded-lg p-6 relative overflow-hidden min-h-[300px]">
            {/* HUD grid lines */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(2,6,23,0.9))] pointer-events-none" />
            <div className="absolute top-2 left-2 font-mono text-[9px] text-slate-600">SYS_LOC // 0x489F</div>
            <div className="absolute bottom-2 right-2 font-mono text-[9px] text-slate-600">RENDER_V // HOLO_ENGINE_3D</div>
            
            {step === 1 ? (
              <div className="text-center flex flex-col items-center gap-4 animate-fade-in">
                <div className="w-24 h-24 rounded-full border border-dashed border-emerald-500/30 flex items-center justify-center relative animate-[spin_30s_linear_infinite]">
                  <div className="w-20 h-20 rounded-full border border-emerald-500/20 flex items-center justify-center">
                    <span className="text-4xl text-emerald-500/70 animate-pulse">🔒</span>
                  </div>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-300 uppercase tracking-widest font-sans">
                    Otorisasi Akses
                  </h3>
                  <p className="text-xs text-slate-500 font-mono mt-2 max-w-[200px] leading-relaxed">
                    Identitas Operator diperlukan untuk memetakan koordinat taktis dan mendelegasikan misi pertahanan negara.
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-center flex flex-col items-center justify-between h-full w-full py-4 animate-fade-in">
                <div className="relative w-44 h-44 flex items-center justify-center">
                  {/* Hologram rotating radar circles */}
                  <div className="absolute inset-0 rounded-full border border-dashed border-emerald-500/20 animate-[spin_20s_linear_infinite]" />
                  <div className="absolute inset-2 rounded-full border border-emerald-500/10 animate-[spin_10s_linear_infinite_reverse]" />
                  <div className="absolute inset-4 rounded-full bg-radial from-emerald-500/10 to-transparent opacity-60 animate-pulse" />
                  
                  {/* Glowing core profile emoji */}
                  <div className="text-7xl z-10 filter drop-shadow-[0_0_15px_rgba(16,185,129,0.5)] transform hover:scale-110 transition-transform duration-300">
                    {step === 2 ? (gender === "male" ? "👨" : "👩") : activeSkinDef?.emoji}
                  </div>

                  {/* Tech bracket decoration */}
                  <div className="absolute -top-1 -left-1 w-4 h-4 border-t-2 border-l-2 border-emerald-400" />
                  <div className="absolute -top-1 -right-1 w-4 h-4 border-t-2 border-r-2 border-emerald-400" />
                  <div className="absolute -bottom-1 -left-1 w-4 h-4 border-b-2 border-l-2 border-emerald-400" />
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 border-b-2 border-r-2 border-emerald-400" />
                </div>

                <div className="mt-4 z-10">
                  <span className="text-[10px] font-mono px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded uppercase tracking-widest animate-pulse">
                    CLEARANCE: CLASS-01 OPERATOR
                  </span>
                  <h4 className="text-base font-bold text-emerald-400 font-sans tracking-wide mt-2">
                    {username || "ANONYMOUS_WIRA"}
                  </h4>
                  <p className="text-xs text-slate-500 font-mono uppercase tracking-wider mt-1">
                    {step === 3 ? `${activeSkinDef?.label}` : `GEN_TYPE: ${gender === "male" ? "MALE" : "FEMALE"}`}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT SIDE: Dynamic Form Controls */}
          <div className="lg:col-span-7 flex flex-col justify-between">
            
            {/* Step 1 Form */}
            {step === 1 && (
              <div className="flex flex-col gap-6">
                <div>
                  <h2 className="text-lg font-black text-slate-100 uppercase tracking-widest font-sans">
                    Registrasi Operator Baru
                  </h2>
                  <p className="text-xs text-slate-500 font-mono mt-1">
                    Buat sandi baru untuk inisialisasi profile, atau login jika profile Anda sudah terdaftar di database server.
                  </p>
                </div>

                {/* Input Fields */}
                <div className="flex flex-col gap-4">
                  
                  {/* Name field */}
                  <div className="flex flex-col gap-2">
                    <label
                      htmlFor="username-input"
                      className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest"
                    >
                      [+] Sandi Operator (Nama)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-600 font-mono text-xs">@</span>
                      <input
                        id="username-input"
                        type="text"
                        value={username}
                        onChange={(e) => {
                          setUsername(e.target.value);
                          if (errors.username)
                            setErrors((prev) => ({ ...prev, username: undefined }));
                        }}
                        placeholder="Maks. 16 Karakter..."
                        maxLength={16}
                        className="w-full pl-9 pr-4 py-3 bg-slate-950 border border-emerald-500/20 rounded text-slate-100 text-sm font-mono tracking-widest placeholder-slate-700 focus:border-emerald-500 focus:shadow-[0_0_15px_rgba(16,185,129,0.15)] transition-all duration-300"
                      />
                    </div>
                    {errors.username && (
                      <p className="text-xs font-mono text-rose-500 animate-pulse mt-0.5">
                        ⚠ {errors.username}
                      </p>
                    )}
                  </div>

                  {/* Password field */}
                  <div className="flex flex-col gap-2">
                    <label
                      htmlFor="password-input"
                      className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest"
                    >
                      [+] Tactical Authorization Key (Password)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-600 font-mono text-xs">#</span>
                      <input
                        id="password-input"
                        type="password"
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          if (errors.password)
                            setErrors((prev) => ({ ...prev, password: undefined }));
                        }}
                        placeholder="Minimal 6 karakter..."
                        className="w-full pl-9 pr-4 py-3 bg-slate-950 border border-emerald-500/20 rounded text-slate-100 text-sm font-mono tracking-widest placeholder-slate-700 focus:border-emerald-500 focus:shadow-[0_0_15px_rgba(16,185,129,0.15)] transition-all duration-300"
                      />
                    </div>
                    {errors.password && (
                      <p className="text-xs font-mono text-rose-500 animate-pulse mt-0.5">
                        ⚠ {errors.password}
                      </p>
                    )}
                  </div>

                </div>

                {/* Continue button */}
                <button
                  id="step1-next-btn"
                  onClick={handleStep1Next}
                  disabled={!usernameValid || !passwordValid}
                  className={`w-full py-4 rounded font-black tracking-widest uppercase transition-all duration-300 font-sans ${
                    usernameValid && passwordValid
                      ? "bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-[0_0_20px_rgba(16,185,129,0.35)] cursor-pointer"
                      : "bg-slate-900 border border-slate-800 text-slate-600 cursor-not-allowed"
                  }`}
                >
                  VERIFIKASI & LANJUTKAN →
                </button>
              </div>
            )}

            {/* Step 2 Form */}
            {step === 2 && (
              <div className="flex flex-col gap-6">
                <div>
                  <h2 className="text-lg font-black text-slate-100 uppercase tracking-widest font-sans">
                    Konfigurasi Profil Biometrik
                  </h2>
                  <p className="text-xs text-slate-500 font-mono mt-1">
                    Silakan tentukan identitas biologis operator untuk inisialisasi basis data WiraNusa.
                  </p>
                </div>

                <div className="flex flex-col md:flex-row gap-4 my-2">
                  {(
                    [
                      { value: "male" as Gender, label: "Pria (Operator Male)", emoji: "👨", desc: "Satriya & Wira Cyber" },
                      { value: "female" as Gender, label: "Wanita (Operator Female)", emoji: "👩", desc: "Srikandi & Ratu Medis" },
                    ] as const
                  ).map((option) => (
                    <button
                      key={option.value}
                      id={`gender-${option.value}-btn`}
                      onClick={() => setGender(option.value)}
                      className={`flex-1 flex flex-col items-center gap-3 p-6 rounded border transition-all duration-300 cursor-pointer ${
                        gender === option.value
                          ? "bg-emerald-500/10 border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.2)] text-emerald-400"
                          : "bg-slate-950/80 border-emerald-500/10 text-slate-500 hover:border-emerald-500/30 hover:text-slate-300"
                      }`}
                    >
                      <span className="text-5xl">{option.emoji}</span>
                      <div className="text-center">
                        <span className="block text-xs font-black tracking-widest uppercase font-sans">
                          {option.label}
                        </span>
                        <span className="block text-[9px] font-mono text-slate-500 mt-1 uppercase tracking-wider">
                          {option.desc}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>

                {/* Back & Next Navigation Buttons */}
                <div className="flex gap-4">
                  <button
                    id="step2-back-btn"
                    onClick={() => setStep(1)}
                    className="flex-1 py-3.5 border border-emerald-500/30 bg-transparent text-emerald-400 font-bold font-sans tracking-widest uppercase rounded hover:bg-emerald-500/5 hover:text-emerald-300 cursor-pointer transition-all duration-200"
                  >
                    ← KEMBALI
                  </button>
                  <button
                    id="step2-next-btn"
                    onClick={handleStep2Next}
                    className="flex-[2] py-3.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black font-sans tracking-widest uppercase rounded shadow-[0_0_20px_rgba(16,185,129,0.3)] cursor-pointer transition-all duration-200"
                  >
                    KONFIRMASI →
                  </button>
                </div>
              </div>
            )}

            {/* Step 3 Form */}
            {step === 3 && (
              <div className="flex flex-col gap-6">
                <div>
                  <h2 className="text-lg font-black text-slate-100 uppercase tracking-widest font-sans">
                    Registrasi Skin / Avatar
                  </h2>
                  <p className="text-xs text-slate-500 font-mono mt-1">
                    Pilih modul visualisasi taktis di bawah ini untuk mewakili kehadiran Anda di Pusat Komando Nasional.
                  </p>
                </div>

                {/* Grid layout for skins selection */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 my-2 max-h-[220px] overflow-y-auto pr-1 tactical-scroll">
                  {skins.map((skin: SkinDef) => (
                    <button
                      key={skin.id}
                      id={`skin-${skin.id}-btn`}
                      onClick={() => setSelectedSkin(skin.id)}
                      className={`flex flex-col items-center gap-2 p-3.5 rounded border transition-all duration-300 cursor-pointer ${
                        selectedSkin === skin.id
                          ? "bg-emerald-500/10 border-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.15)] text-emerald-400"
                          : "bg-slate-950/80 border-emerald-500/10 text-slate-400 hover:border-emerald-500/30 hover:text-slate-200"
                      }`}
                    >
                      <div className="relative">
                        <span className="text-4xl filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">
                          {skin.emoji}
                        </span>
                        {selectedSkin === skin.id && (
                          <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 text-slate-950 rounded-full flex items-center justify-center text-[10px] font-black border border-slate-950">
                            ✓
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] font-black font-sans uppercase tracking-widest text-center truncate w-full">
                        {skin.label}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Back & Finish Buttons */}
                <div className="flex gap-4">
                  <button
                    id="step3-back-btn"
                    onClick={() => setStep(2)}
                    className="flex-1 py-3.5 border border-emerald-500/30 bg-transparent text-emerald-400 font-bold font-sans tracking-widest uppercase rounded hover:bg-emerald-500/5 hover:text-emerald-300 cursor-pointer transition-all duration-200"
                  >
                    ← KEMBALI
                  </button>
                  <button
                    id="start-mission-btn"
                    onClick={() => void handleFinish()}
                    disabled={!selectedSkin || isSubmitting}
                    className={`flex-[2] py-3.5 rounded font-black font-sans tracking-widest uppercase transition-all duration-300 ${
                      selectedSkin && !isSubmitting
                        ? "bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-[0_0_20px_rgba(16,185,129,0.35)] cursor-pointer"
                        : "bg-slate-900 border border-slate-800 text-slate-600 cursor-not-allowed"
                    }`}
                  >
                    {isSubmitting ? "MENGAKTIFKAN..." : "INISIALISASI MISI 🚀"}
                  </button>
                </div>
              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  );
}
// EOF: src/app/auth/select-avatar/page.tsx
