"use client";

import React, { useRef, useEffect, useState, useCallback } from "react";
import { geoMercator, geoPath, type GeoPermissibleObjects } from "d3-geo";
import type { MissionLog } from "@/types";
import { findProvinceCentroid } from "@/data/province-centroids";

/* ────────────────────────────── TYPES ────────────────────────────── */

interface CommandMapProps {
  missions: MissionLog[];
  onNodeClick: (log: MissionLog) => void;
}

interface ScanState {
  active: boolean;
  targetY: number;
  startTime: number;
}

interface GeoFeature {
  type: string;
  geometry: GeoPermissibleObjects;
  properties: { Propinsi?: string; kode?: number; ID?: number };
}

interface GeoFeatureCollection {
  type: string;
  features: GeoFeature[];
}

/* ────────────────────────── CONSTANTS ────────────────────────── */

const CANVAS_W = 1000;
const CANVAS_H = 500;
const GEOJSON_URL =
  "https://raw.githubusercontent.com/superpikar/indonesia-geojson/master/indonesia-province-simple.json";

const THREAT_COLORS: Record<string, string> = {
  CRITICAL: "#f43f5e",
  HIGH: "#f59e0b",
  MEDIUM: "#10b981",
  LOW: "#6366f1",
};

/* ────────────────────────── HELPERS ────────────────────────── */

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const result = /^#([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return { r: 0, g: 0, b: 0 };
  return {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16),
  };
}

function easeOut(t: number): number {
  return 1 - Math.pow(1 - Math.min(t, 1), 3);
}

/* ═══════════════════════════ COMPONENT ═══════════════════════════ */

export default function CommandMap({
  missions,
  onNodeClick,
}: CommandMapProps): React.JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const animFrameRef = useRef<number>(0);
  const prevMissionCountRef = useRef<number>(0);
  const geoDataRef = useRef<GeoFeatureCollection | null>(null);
  const scanRef = useRef<ScanState>({
    active: false,
    targetY: 0,
    startTime: 0,
  });

  const [hoveredLog, setHoveredLog] = useState<MissionLog | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const [mousePos, setMousePos] = useState<{ x: number; y: number } | null>(
    null
  );
  const [geoLoaded, setGeoLoaded] = useState(false);
  const [hoveredProvince, setHoveredProvince] = useState<string | null>(null);

  /* ──────── D3 Projection (fitted to canvas) ──────── */
  const projection = useCallback(() => {
    return geoMercator()
      .center([118, -2.5]) // Center on Indonesia
      .scale(1350) // Zoom level to fit Indonesia
      .translate([CANVAS_W / 2, CANVAS_H / 2]);
  }, []);

  /* ──────── Fetch GeoJSON on mount ──────── */
  useEffect(() => {
    let cancelled = false;

    async function loadGeoData(): Promise<void> {
      try {
        const res = await fetch(GEOJSON_URL);
        if (!res.ok) throw new Error("Failed to fetch GeoJSON");
        const data = await res.json();
        if (!cancelled) {
          geoDataRef.current = data;
          setGeoLoaded(true);
        }
      } catch {
        // Silently fail — map renders empty grid as fallback
        console.warn("[CommandMap] Failed to load Indonesia GeoJSON");
      }
    }

    void loadGeoData();
    return () => {
      cancelled = true;
    };
  }, []);

  /* ──────── Detect new mission → trigger scan ──────── */
  useEffect(() => {
    if (missions.length > prevMissionCountRef.current && missions.length > 0) {
      const centroid = findProvinceCentroid(missions[0].affected_region);
      const proj = projection();
      const projected = proj([centroid.lng, centroid.lat]);
      scanRef.current = {
        active: true,
        targetY: projected ? projected[1] : CANVAS_H / 2,
        startTime: performance.now(),
      };
    }
    prevMissionCountRef.current = missions.length;
  }, [missions, projection]);

  /* ──────── Get mission positions via province centroids ──────── */
  const getMissionPos = useCallback(
    (log: MissionLog): { x: number; y: number } | null => {
      const centroid = findProvinceCentroid(log.affected_region);
      const proj = projection();
      const point = proj([centroid.lng, centroid.lat]);
      if (!point) return null;
      return { x: point[0], y: point[1] };
    },
    [projection]
  );

  /* ══════════════════ MAIN RENDER LOOP ══════════════════ */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let lastTime = 0;

    function render(now: number): void {
      if (now - lastTime < 16) {
        animFrameRef.current = requestAnimationFrame(render);
        return;
      }
      lastTime = now;

      const c = ctx as CanvasRenderingContext2D;
      c.clearRect(0, 0, CANVAS_W, CANVAS_H);

      /* ── 1. Background radar grid ── */
      c.strokeStyle = "rgba(16, 185, 129, 0.04)";
      c.lineWidth = 0.5;
      for (let gx = 0; gx < CANVAS_W; gx += 40) {
        c.beginPath();
        c.moveTo(gx, 0);
        c.lineTo(gx, CANVAS_H);
        c.stroke();
      }
      for (let gy = 0; gy < CANVAS_H; gy += 40) {
        c.beginPath();
        c.moveTo(0, gy);
        c.lineTo(CANVAS_W, gy);
        c.stroke();
      }

      /* ── 2. Concentric radar circles ── */
      c.strokeStyle = "rgba(16, 185, 129, 0.025)";
      c.lineWidth = 1;
      for (let r = 80; r < 600; r += 120) {
        c.beginPath();
        c.arc(CANVAS_W / 2, CANVAS_H / 2, r, 0, Math.PI * 2);
        c.stroke();
      }

      /* ── 3. Compass labels ── */
      c.font = "bold 8px monospace";
      c.fillStyle = "rgba(16, 185, 129, 0.35)";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText("N [000°]", CANVAS_W / 2, 12);
      c.fillText("S [180°]", CANVAS_W / 2, CANVAS_H - 12);
      c.fillText("W [270°]", 25, CANVAS_H / 2);
      c.fillText("E [090°]", CANVAS_W - 25, CANVAS_H / 2);

      /* ── 4. Latitude / Longitude coordinate grid labels ── */
      const proj = projection();
      c.font = "7px monospace";
      c.fillStyle = "rgba(100, 116, 139, 0.35)";
      // Longitude labels (bottom edge)
      for (let lon = 95; lon <= 141; lon += 5) {
        const pt = proj([lon, -10]);
        if (pt && pt[0] > 10 && pt[0] < CANVAS_W - 10) {
          c.textAlign = "center";
          c.fillText(`${lon}°E`, pt[0], CANVAS_H - 3);
        }
      }
      // Latitude labels (left edge)
      for (let lat = 6; lat >= -11; lat -= 3) {
        const pt = proj([94, lat]);
        if (pt && pt[1] > 10 && pt[1] < CANVAS_H - 10) {
          c.textAlign = "left";
          c.fillText(`${Math.abs(lat)}°${lat >= 0 ? "N" : "S"}`, 3, pt[1]);
        }
      }

      /* ── 5. Draw REAL province boundaries from GeoJSON ── */
      const geoData = geoDataRef.current;
      if (geoData) {
        const pathGen = geoPath(proj);

        for (const feature of geoData.features) {
          const provinceName = feature.properties?.Propinsi || "";
          const isHovered =
            hoveredProvince &&
            provinceName.toUpperCase().includes(hoveredProvince.toUpperCase());

          // Check if this province has active threats
          const hasThreat = missions.some((m) => {
            const upper = m.affected_region.toUpperCase();
            return (
              provinceName.toUpperCase().includes(upper) ||
              upper.includes(provinceName.toUpperCase())
            );
          });

          c.save();

          // Province fill
          if (hasThreat) {
            c.fillStyle = "rgba(244, 63, 94, 0.08)";
          } else if (isHovered) {
            c.fillStyle = "rgba(16, 185, 129, 0.12)";
          } else {
            c.fillStyle = "rgba(16, 185, 129, 0.03)";
          }

          // Province stroke
          if (hasThreat) {
            c.strokeStyle = "rgba(244, 63, 94, 0.5)";
            c.shadowColor = "rgba(244, 63, 94, 0.3)";
            c.shadowBlur = 6;
          } else if (isHovered) {
            c.strokeStyle = "rgba(16, 185, 129, 0.7)";
            c.shadowColor = "rgba(16, 185, 129, 0.4)";
            c.shadowBlur = 8;
          } else {
            c.strokeStyle = "rgba(16, 185, 129, 0.3)";
            c.shadowColor = "rgba(16, 185, 129, 0.15)";
            c.shadowBlur = 3;
          }
          c.lineWidth = isHovered ? 1.8 : 1;

          // Use D3 geoPath to render the actual province shape
          const path2d = new Path2D(pathGen(feature.geometry) || "");
          c.fill(path2d);
          c.stroke(path2d);

          c.restore();
        }
      }

      /* ── 6. Active rotating radar sweep ── */
      const sweepAngle = (now / 4000) % (Math.PI * 2);
      c.save();
      c.translate(CANVAS_W / 2, CANVAS_H / 2);
      c.rotate(sweepAngle);

      c.strokeStyle = "rgba(16, 185, 129, 0.08)";
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(550, 0);
      c.stroke();

      const sweepWedge = c.createRadialGradient(0, 0, 10, 0, 0, 550);
      sweepWedge.addColorStop(0, "rgba(16, 185, 129, 0.04)");
      sweepWedge.addColorStop(1, "rgba(16, 185, 129, 0)");
      c.fillStyle = sweepWedge;
      c.beginPath();
      c.moveTo(0, 0);
      c.arc(0, 0, 550, -0.22, 0);
      c.closePath();
      c.fill();
      c.restore();

      /* ── 7. Cursor targeting reticle ── */
      if (mousePos) {
        c.save();
        c.strokeStyle = "rgba(16, 185, 129, 0.15)";
        c.lineWidth = 0.7;
        c.setLineDash([3, 3]);

        c.beginPath();
        c.moveTo(0, mousePos.y);
        c.lineTo(CANVAS_W, mousePos.y);
        c.stroke();

        c.beginPath();
        c.moveTo(mousePos.x, 0);
        c.lineTo(mousePos.x, CANVAS_H);
        c.stroke();

        c.setLineDash([]);
        c.strokeStyle = "rgba(16, 185, 129, 0.3)";
        c.lineWidth = 1;
        c.beginPath();
        c.arc(mousePos.x, mousePos.y, 14, 0, Math.PI * 2);
        c.stroke();

        // Reticle ticks
        c.beginPath();
        c.moveTo(mousePos.x - 20, mousePos.y);
        c.lineTo(mousePos.x - 10, mousePos.y);
        c.moveTo(mousePos.x + 10, mousePos.y);
        c.lineTo(mousePos.x + 20, mousePos.y);
        c.moveTo(mousePos.x, mousePos.y - 20);
        c.lineTo(mousePos.x, mousePos.y - 10);
        c.moveTo(mousePos.x, mousePos.y + 10);
        c.lineTo(mousePos.x, mousePos.y + 20);
        c.stroke();

        // Reverse-project to get lat/lng from cursor position
        const inversed = proj.invert?.([mousePos.x, mousePos.y]);
        if (inversed) {
          c.font = "9px monospace";
          c.fillStyle = "rgba(16, 185, 129, 0.7)";
          c.textAlign = "left";
          c.fillText(
            `${Math.abs(inversed[1]).toFixed(2)}°${inversed[1] >= 0 ? "N" : "S"} / ${Math.abs(inversed[0]).toFixed(2)}°${inversed[0] >= 0 ? "E" : "W"}`,
            mousePos.x + 18,
            mousePos.y - 18
          );
        }

        c.restore();
      }

      /* ── 8. Render threat nodes at REAL province coordinates ── */
      for (const mission of missions) {
        const pos = getMissionPos(mission);
        if (!pos) continue;

        const { x, y } = pos;
        const color = THREAT_COLORS[mission.threat_level] || "#6366f1";
        const rgb = hexToRgb(color);
        const isHighThreat =
          mission.threat_level === "CRITICAL" ||
          mission.threat_level === "HIGH";

        // Sonar pulse rings for high threats
        if (isHighThreat) {
          const isCritical = mission.threat_level === "CRITICAL";
          const pulseSpeed = isCritical ? 1200 : 1800;

          // Ring 1
          const t1 = (now % pulseSpeed) / pulseSpeed;
          const r1 = 6 + t1 * 28;
          c.beginPath();
          c.arc(x, y, r1, 0, Math.PI * 2);
          c.strokeStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${1 - t1})`;
          c.lineWidth = 1.5;
          c.stroke();

          // Ring 2
          const t2 = ((now + pulseSpeed / 2) % pulseSpeed) / pulseSpeed;
          const r2 = 6 + t2 * 28;
          c.beginPath();
          c.arc(x, y, r2, 0, Math.PI * 2);
          c.strokeStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${(1 - t2) * 0.6})`;
          c.lineWidth = 0.8;
          c.stroke();

          // Rotating target brackets
          c.save();
          c.translate(x, y);
          c.rotate((now / 1000) * (isCritical ? 1.5 : 0.8));
          c.strokeStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.3)`;
          c.lineWidth = 1;
          c.beginPath();
          c.arc(0, 0, 12, 0, Math.PI / 2);
          c.stroke();
          c.beginPath();
          c.arc(0, 0, 12, Math.PI, Math.PI * 1.5);
          c.stroke();
          c.restore();
        }

        // Outer glow
        c.save();
        c.shadowColor = color;
        c.shadowBlur = 12;
        c.beginPath();
        c.arc(x, y, 6, 0, Math.PI * 2);
        c.fillStyle = color;
        c.fill();
        c.restore();

        // Inner white core
        c.beginPath();
        c.arc(x, y, 2, 0, Math.PI * 2);
        c.fillStyle = "#ffffff";
        c.fill();

        // Label: province name
        c.font = "bold 7px monospace";
        c.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.9)`;
        c.textAlign = "center";
        c.fillText(
          mission.affected_region.toUpperCase(),
          x,
          y - 14
        );
      }

      /* ── 9. Connection lines between threat nodes ── */
      if (missions.length >= 2) {
        c.save();
        c.setLineDash([2, 4]);
        c.strokeStyle = "rgba(244, 63, 94, 0.12)";
        c.lineWidth = 0.8;

        for (let i = 0; i < missions.length - 1; i++) {
          const posA = getMissionPos(missions[i]);
          const posB = getMissionPos(missions[i + 1]);
          if (!posA || !posB) continue;

          c.beginPath();
          c.moveTo(posA.x, posA.y);
          c.lineTo(posB.x, posB.y);
          c.stroke();
        }
        c.setLineDash([]);
        c.restore();
      }

      /* ── 10. Satellite scan laser ── */
      const scan = scanRef.current;
      if (scan.active) {
        const scanElapsed = now - scan.startTime;
        const progress = easeOut(scanElapsed / 1000);
        const lineY = progress * scan.targetY;

        c.save();
        c.shadowColor = "rgba(251, 191, 36, 0.9)";
        c.shadowBlur = 20;
        c.strokeStyle = "rgba(251, 191, 36, 0.8)";
        c.lineWidth = 2.5;
        c.beginPath();
        c.moveTo(0, lineY);
        c.lineTo(CANVAS_W, lineY);
        c.stroke();

        const grad = c.createLinearGradient(0, lineY - 15, 0, lineY);
        grad.addColorStop(0, "rgba(251, 191, 36, 0)");
        grad.addColorStop(1, "rgba(251, 191, 36, 0.06)");
        c.fillStyle = grad;
        c.fillRect(0, lineY - 15, CANVAS_W, 15);
        c.restore();

        if (scanElapsed >= 1000) {
          scanRef.current = { ...scanRef.current, active: false };
        }
      }

      /* ── 11. Loading indicator if GeoJSON not yet loaded ── */
      if (!geoDataRef.current) {
        c.save();
        c.font = "bold 11px monospace";
        c.fillStyle = "rgba(16, 185, 129, 0.6)";
        c.textAlign = "center";
        c.textBaseline = "middle";
        const dots = ".".repeat(Math.floor((now / 500) % 4));
        c.fillText(
          `LOADING GEOSPATIAL DATA${dots}`,
          CANVAS_W / 2,
          CANVAS_H / 2
        );

        // Spinning loading ring
        c.strokeStyle = "rgba(16, 185, 129, 0.3)";
        c.lineWidth = 2;
        const loadAngle = (now / 800) % (Math.PI * 2);
        c.beginPath();
        c.arc(CANVAS_W / 2, CANVAS_H / 2 + 30, 15, loadAngle, loadAngle + Math.PI * 1.5);
        c.stroke();
        c.restore();
      }

      animFrameRef.current = requestAnimationFrame(render);
    }

    animFrameRef.current = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animFrameRef.current);
    };
  }, [missions, mousePos, geoLoaded, hoveredProvince, projection, getMissionPos]);

  /* ──────── Mouse handlers ──────── */
  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>): void => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const scaleX = CANVAS_W / rect.width;
      const scaleY = CANVAS_H / rect.height;
      const mx = (e.clientX - rect.left) * scaleX;
      const my = (e.clientY - rect.top) * scaleY;

      setMousePos({ x: mx, y: my });

      // Check hover on threat nodes
      let found: MissionLog | null = null;
      for (const mission of missions) {
        const pos = getMissionPos(mission);
        if (!pos) continue;
        const dx = mx - pos.x;
        const dy = my - pos.y;
        if (Math.sqrt(dx * dx + dy * dy) < 18) {
          found = mission;
          break;
        }
      }

      setHoveredLog(found);
      if (found && wrapperRef.current) {
        const wrapperRect = wrapperRef.current.getBoundingClientRect();
        setTooltipPos({
          x: e.clientX - wrapperRect.left + 15,
          y: e.clientY - wrapperRect.top - 12,
        });
      }

      // Check hover on province polygon (using D3 geoContains)
      const geoData = geoDataRef.current;
      if (geoData) {
        const proj = projection();
        const inversed = proj.invert?.([mx, my]);
        if (inversed) {
          let foundProvince: string | null = null;
          for (const feature of geoData.features) {
            const path = geoPath(proj);
            // Use geoContains equivalent: check if point is inside the path
            if (path.bounds(feature.geometry)) {
              const ctx2d = document.createElement("canvas").getContext("2d");
              if (ctx2d) {
                const pathStr = path(feature.geometry);
                if (pathStr) {
                  const p = new Path2D(pathStr);
                  if (ctx2d.isPointInPath(p, mx, my)) {
                    foundProvince = feature.properties?.Propinsi || null;
                    break;
                  }
                }
              }
            }
          }
          setHoveredProvince(foundProvince);
        }
      }
    },
    [missions, projection, getMissionPos]
  );

  const handleMouseLeave = (): void => {
    setMousePos(null);
    setHoveredLog(null);
    setHoveredProvince(null);
  };

  const handleCanvasClick = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>): void => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const scaleX = CANVAS_W / rect.width;
      const scaleY = CANVAS_H / rect.height;
      const mx = (e.clientX - rect.left) * scaleX;
      const my = (e.clientY - rect.top) * scaleY;

      for (const mission of missions) {
        const pos = getMissionPos(mission);
        if (!pos) continue;
        const dx = mx - pos.x;
        const dy = my - pos.y;
        if (Math.sqrt(dx * dx + dy * dy) < 18) {
          onNodeClick(mission);
          break;
        }
      }
    },
    [missions, onNodeClick, getMissionPos]
  );

  return (
    <div ref={wrapperRef} className="relative w-full overflow-hidden select-none">
      <canvas
        ref={canvasRef}
        width={CANVAS_W}
        height={CANVAS_H}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={handleCanvasClick}
        className="w-full h-auto rounded border border-emerald-500/20 bg-slate-950/95 transition-all duration-300 block shadow-inner"
        style={{
          cursor: hoveredLog ? "pointer" : "crosshair",
        }}
      />

      {/* Province hover label */}
      {hoveredProvince && !hoveredLog && mousePos && (
        <div
          className="absolute font-mono text-[10px] px-2 py-1 bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 rounded pointer-events-none z-20 uppercase tracking-widest font-bold"
          style={{
            left: (mousePos.x / CANVAS_W) * 100 + "%",
            top: (mousePos.y / CANVAS_H) * 100 + "%",
            transform: "translate(15px, -50%)",
          }}
        >
          {hoveredProvince}
        </div>
      )}

      {/* Threat node tooltip */}
      {hoveredLog && (
        <div
          className="absolute border border-emerald-500/30 bg-slate-950/95 font-mono text-[10px] md:text-xs px-3.5 py-2.5 rounded shadow-[0_4px_20px_rgba(2,6,23,0.9)] text-slate-100 pointer-events-none z-30 transition-all duration-100 flex flex-col gap-1"
          style={{
            left: tooltipPos.x,
            top: tooltipPos.y,
          }}
        >
          <div className="absolute top-1.5 left-1.5 text-[7px] text-emerald-400 font-bold leading-none">
            [+]
          </div>
          <div className="absolute top-1.5 right-1.5 text-[7px] text-emerald-400 font-bold leading-none">
            [+]
          </div>

          <div className="flex items-center gap-1.5 border-b border-emerald-500/10 pb-1.5 mb-1.5">
            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
            <span className="font-black text-emerald-400 uppercase tracking-widest text-[9.5px]">
              {hoveredLog.affected_region.toUpperCase()}
            </span>
          </div>

          <div className="flex flex-col gap-0.5">
            <div>
              <span className="text-slate-500">TASKFORCE:</span>{" "}
              <span className="text-emerald-400 font-bold">
                {hoveredLog.recommended_agency}
              </span>
            </div>
            <div>
              <span className="text-slate-500">SEVERITY:</span>{" "}
              <span
                style={{
                  color: THREAT_COLORS[hoveredLog.threat_level],
                }}
                className="font-bold"
              >
                {hoveredLog.threat_level}
              </span>
            </div>
            <div className="border-t border-slate-900 mt-1 pt-1 flex justify-between gap-4 font-black">
              <span className="text-slate-500">REWARD:</span>{" "}
              <span className="text-amber-400">
                +{hoveredLog.xp_reward} XP
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
// EOF: src/components/CommandMap.tsx
