"use client";

/**
 * WINDOW TO SOMEWHERE v2.0
 * Principal Creative Technologist & Full-Stack Architect
 * 
 * page.tsx — Root page component (Next.js 14 App Router)
 * All sub-components are co-located for clarity; split as needed.
 */

import React, {
  useEffect, useRef, useState, useCallback, useContext, createContext, useReducer
} from "react";
import { format } from "date-fns";
import { toZonedTime } from "date-fns-tz";

// ─────────────────────────────────────────────
// FEED CATALOGUE — 10 Curated "Lonely" Streams
// ─────────────────────────────────────────────
export const FEEDS = [
  {
    id: "iss",
    title: "ISS Live Feed",
    subtitle: "Low Earth Orbit",
    youtubeId: "H999s0P4Er4", // NASA Live
    lat: 0,
    lng: 0,
    timezone: "UTC",
    city: "International Space Station",
    country: "LEO / ~408km",
    tags: ["space", "orbital", "silence"],
    altStream: "https://www.youtube.com/embed/H999s0P4Er4?autoplay=1&mute=1",
  },
  {
    id: "shibuya",
    title: "Shibuya Crossing",
    subtitle: "Tokyo, Japan",
    youtubeId: "ZDMtdznUMbE",
    lat: 35.6595,
    lng: 139.7004,
    timezone: "Asia/Tokyo",
    city: "Tokyo",
    country: "Japan",
    tags: ["urban", "rain", "neon"],
    altStream: "https://www.youtube.com/embed/ZDMtdznUMbE?autoplay=1&mute=1",
  },
  {
    id: "kyoto-temple",
    title: "Fushimi Inari",
    subtitle: "Kyoto, Japan",
    youtubeId: "aBi29BSTV38",
    lat: 34.9671,
    lng: 135.7727,
    timezone: "Asia/Tokyo",
    city: "Kyoto",
    country: "Japan",
    tags: ["sacred", "forest", "ancient"],
    altStream: "https://www.youtube.com/embed/aBi29BSTV38?autoplay=1&mute=1",
  },
  {
    id: "svalbard",
    title: "Svalbard Observatory",
    subtitle: "Arctic Norway",
    youtubeId: "Ztm3DCCsHwM",
    lat: 78.2232,
    lng: 15.6469,
    timezone: "Arctic/Longyearbyen",
    city: "Longyearbyen",
    country: "Norway",
    tags: ["arctic", "aurora", "silence"],
    altStream: "https://www.youtube.com/embed/Ztm3DCCsHwM?autoplay=1&mute=1",
  },
  {
    id: "new-york-rain",
    title: "Times Square",
    subtitle: "New York, USA",
    youtubeId: "IFjFp8y5MoQ",
    lat: 40.758,
    lng: -73.9855,
    timezone: "America/New_York",
    city: "New York",
    country: "United States",
    tags: ["urban", "electric", "density"],
    altStream: "https://www.youtube.com/embed/IFjFp8y5MoQ?autoplay=1&mute=1",
  },
  {
    id: "sahara",
    title: "Sahara Desert Dusk",
    subtitle: "Morocco",
    youtubeId: "4N5AKgvnFfI",
    lat: 31.7917,
    lng: -7.0926,
    timezone: "Africa/Casablanca",
    city: "Merzouga",
    country: "Morocco",
    tags: ["desert", "vast", "silence"],
    altStream: "https://www.youtube.com/embed/4N5AKgvnFfI?autoplay=1&mute=1",
  },
  {
    id: "iceland-geysir",
    title: "Geysir Hotspring",
    subtitle: "Iceland",
    youtubeId: "oBb0B6YOm9E",
    lat: 64.3107,
    lng: -20.3015,
    timezone: "Atlantic/Reykjavik",
    city: "Geysir",
    country: "Iceland",
    tags: ["volcanic", "primal", "fog"],
    altStream: "https://www.youtube.com/embed/oBb0B6YOm9E?autoplay=1&mute=1",
  },
  {
    id: "venice-canal",
    title: "Grand Canal",
    subtitle: "Venice, Italy",
    youtubeId: "2Y-wd-LfNGc",
    lat: 45.4408,
    lng: 12.3155,
    timezone: "Europe/Rome",
    city: "Venice",
    country: "Italy",
    tags: ["water", "decay", "twilight"],
    altStream: "https://www.youtube.com/embed/2Y-wd-LfNGc?autoplay=1&mute=1",
  },
  {
    id: "antarctica",
    title: "McMurdo Station",
    subtitle: "Antarctica",
    youtubeId: "u5U_i7ZwwKA",
    lat: -77.8419,
    lng: 166.6863,
    timezone: "Antarctica/McMurdo",
    city: "McMurdo Station",
    country: "Antarctica",
    tags: ["polar", "isolation", "white"],
    altStream: "https://www.youtube.com/embed/u5U_i7ZwwKA?autoplay=1&mute=1",
  },
  {
    id: "rainforest",
    title: "Amazon Canopy",
    subtitle: "Manaus, Brazil",
    youtubeId: "ygRNoieAnzI",
    lat: -3.1190,
    lng: -60.0217,
    timezone: "America/Manaus",
    city: "Manaus",
    country: "Brazil",
    tags: ["jungle", "green", "life"],
    altStream: "https://www.youtube.com/embed/ygRNoieAnzI?autoplay=1&mute=1",
  },
] as const;

export type Feed = (typeof FEEDS)[number];

// ─────────────────────────────────────────────
// TRAVEL LOG — Zustand-style via useReducer + localStorage
// ─────────────────────────────────────────────
interface LogEntry {
  feedId: string;
  title: string;
  visitedAt: string;
  duration: number; // seconds
}

interface TravelLogState {
  entries: LogEntry[];
}

type LogAction =
  | { type: "ADD_ENTRY"; payload: LogEntry }
  | { type: "CLEAR" };

const TravelLogContext = createContext<{
  state: TravelLogState;
  dispatch: React.Dispatch<LogAction>;
}>({ state: { entries: [] }, dispatch: () => {} });

function travelLogReducer(state: TravelLogState, action: LogAction): TravelLogState {
  switch (action.type) {
    case "ADD_ENTRY": {
      const next = { entries: [action.payload, ...state.entries].slice(0, 50) };
      if (typeof window !== "undefined") localStorage.setItem("travel-log", JSON.stringify(next));
      return next;
    }
    case "CLEAR":
      if (typeof window !== "undefined") localStorage.removeItem("travel-log");
      return { entries: [] };
    default:
      return state;
  }
}

// ─────────────────────────────────────────────
// useWeather hook
// ─────────────────────────────────────────────
interface WeatherData {
  condition: string; // "Clear" | "Rain" | "Snow" | "Clouds" | etc.
  description: string;
  temp: number;
  humidity: number;
  windSpeed: number;
  icon: string;
  loading: boolean;
  error: string | null;
}

function useWeather(lat: number, lng: number): WeatherData {
  const [data, setData] = useState<WeatherData>({
    condition: "Clear",
    description: "clear sky",
    temp: 20,
    humidity: 50,
    windSpeed: 5,
    icon: "01d",
    loading: true,
    error: null,
  });

  useEffect(() => {
    // NOTE: Replace with your OpenWeatherMap API key
    // For demo, we simulate weather based on location characteristics
    const simulate = () => {
      const isArctic = Math.abs(lat) > 66;
      const isTropical = Math.abs(lat) < 23;
      const isSpace = lat === 0 && lng === 0;

      let condition = "Clear";
      let description = "clear sky";
      let temp = 20;
      let windSpeed = 5;

      if (isSpace) { condition = "Clear"; description = "void of space"; temp = -270; windSpeed = 0; }
      else if (isArctic) { condition = "Snow"; description = "light snow"; temp = -15; windSpeed = 20; }
      else if (isTropical) { condition = "Rain"; description = "tropical showers"; temp = 28; windSpeed = 8; }
      else { condition = ["Clear","Clouds","Rain","Mist"][Math.floor(Math.abs(lng) / 50) % 4]; temp = 15 + Math.random() * 10; windSpeed = 3 + Math.random() * 12; }

      setData({ condition, description, temp: Math.round(temp), humidity: 60, windSpeed: Math.round(windSpeed), icon: condition === "Rain" ? "10d" : condition === "Snow" ? "13d" : "01d", loading: false, error: null });
    };

    const timeout = setTimeout(simulate, 600);
    return () => clearTimeout(timeout);
  }, [lat, lng]);

  return data;
}

// ─────────────────────────────────────────────
// useAtmosphere hook — "Vibe" calculator
// ─────────────────────────────────────────────
interface Atmosphere {
  brightness: number;
  contrast: number;
  saturation: number;
  vibe: "dawn" | "day" | "dusk" | "night" | "deep-night";
  vibeLabel: string;
  cssFilter: string;
}

function useAtmosphere(timezone: string): Atmosphere {
  const [atmo, setAtmo] = useState<Atmosphere>({
    brightness: 1,
    contrast: 1,
    saturation: 1,
    vibe: "day",
    vibeLabel: "DAY",
    cssFilter: "none",
  });

  useEffect(() => {
    const calc = () => {
      const now = toZonedTime(new Date(), timezone);
      const h = now.getHours() + now.getMinutes() / 60;

      let brightness = 1, contrast = 1, saturation = 1;
      let vibe: Atmosphere["vibe"] = "day";
      let vibeLabel = "DAY";

      if (h >= 0 && h < 4) { vibe = "deep-night"; vibeLabel = "DEEP NIGHT"; brightness = 0.65; contrast = 1.3; saturation = 0.6; }
      else if (h >= 4 && h < 6) { vibe = "dawn"; vibeLabel = "DAWN"; brightness = 0.8; contrast = 1.15; saturation = 0.85; }
      else if (h >= 6 && h < 8) { vibe = "dawn"; vibeLabel = "GOLDEN HOUR"; brightness = 0.95; contrast = 1.05; saturation = 1.1; }
      else if (h >= 8 && h < 18) { vibe = "day"; vibeLabel = "DAY"; brightness = 1; contrast = 1; saturation = 1; }
      else if (h >= 18 && h < 20) { vibe = "dusk"; vibeLabel = "DUSK"; brightness = 0.85; contrast = 1.1; saturation = 0.9; }
      else if (h >= 20 && h < 22) { vibe = "night"; vibeLabel = "NIGHT"; brightness = 0.75; contrast = 1.2; saturation = 0.75; }
      else { vibe = "deep-night"; vibeLabel = "DEAD HOURS"; brightness = 0.65; contrast = 1.3; saturation = 0.6; }

      const cssFilter = `brightness(${brightness}) contrast(${contrast}) saturate(${saturation})`;
      setAtmo({ brightness, contrast, saturation, vibe, vibeLabel, cssFilter });
    };
    calc();
    const interval = setInterval(calc, 60_000);
    return () => clearInterval(interval);
  }, [timezone]);

  return atmo;
}

// ─────────────────────────────────────────────
// Custom Cursor Component
// ─────────────────────────────────────────────
function CrosshairCursor({ lat, lng }: { lat: number; lng: number }) {
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const move = (e: MouseEvent) => { setPos({ x: e.clientX, y: e.clientY }); setVisible(true); };
    const leave = () => setVisible(false);
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseleave", leave);
    return () => { window.removeEventListener("mousemove", move); window.removeEventListener("mouseleave", leave); };
  }, []);

  const latStr = lat >= 0 ? `${lat.toFixed(4)}°N` : `${Math.abs(lat).toFixed(4)}°S`;
  const lngStr = lng >= 0 ? `${lng.toFixed(4)}°E` : `${Math.abs(lng).toFixed(4)}°W`;

  return (
    <div
      style={{
        position: "fixed",
        left: pos.x,
        top: pos.y,
        pointerEvents: "none",
        zIndex: 9999,
        transform: "translate(-50%, -50%)",
        opacity: visible ? 1 : 0,
        transition: "opacity 0.2s",
      }}
    >
      {/* Crosshair lines */}
      <div style={{ position: "absolute", width: "20px", height: "1px", background: "rgba(255,255,255,0.8)", top: "50%", left: "50%", transform: "translate(-50%, -50%)" }} />
      <div style={{ position: "absolute", width: "1px", height: "20px", background: "rgba(255,255,255,0.8)", top: "50%", left: "50%", transform: "translate(-50%, -50%)" }} />
      <div style={{ position: "absolute", width: "6px", height: "6px", border: "1px solid rgba(255,255,255,0.8)", borderRadius: "50%", top: "50%", left: "50%", transform: "translate(-50%, -50%)" }} />
      {/* Coords */}
      <div style={{
        position: "absolute",
        left: "14px",
        top: "4px",
        fontFamily: "'JetBrains Mono', 'Roboto Mono', monospace",
        fontSize: "9px",
        color: "rgba(255,255,255,0.6)",
        whiteSpace: "nowrap",
        letterSpacing: "0.05em",
      }}>
        {latStr}<br />{lngStr}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Live Clock Component
// ─────────────────────────────────────────────
function LiveClock({ timezone }: { timezone: string }) {
  const [time, setTime] = useState("");
  const [date, setDate] = useState("");

  useEffect(() => {
    const tick = () => {
      const now = toZonedTime(new Date(), timezone);
      setTime(format(now, "HH:mm:ss"));
      setDate(format(now, "EEE dd MMM yyyy").toUpperCase());
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [timezone]);

  return (
    <div style={{ textAlign: "right" }}>
      <div style={{ fontSize: "22px", letterSpacing: "0.1em", color: "rgba(255,255,255,0.9)", fontVariantNumeric: "tabular-nums" }}>{time}</div>
      <div style={{ fontSize: "9px", letterSpacing: "0.15em", color: "rgba(255,255,255,0.4)", marginTop: "2px" }}>{date}</div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Weather Particle Overlay (Rain / Snow)
// ─────────────────────────────────────────────
function WeatherParticles({ condition }: { condition: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);

  const isRain = condition === "Rain" || condition === "Drizzle" || condition === "Thunderstorm";
  const isSnow = condition === "Snow";
  const active = isRain || isSnow;

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    interface Particle { x: number; y: number; speed: number; len: number; opacity: number; wobble: number; wobbleSpeed: number; }
    const particles: Particle[] = [];
    const count = isRain ? 120 : 60;

    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        speed: isRain ? 8 + Math.random() * 6 : 1.5 + Math.random() * 2,
        len: isRain ? 12 + Math.random() * 18 : 4 + Math.random() * 4,
        opacity: 0.08 + Math.random() * 0.15,
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: 0.02 + Math.random() * 0.03,
      });
    }

    let frame = 0;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      frame++;
      for (const p of particles) {
        ctx.save();
        ctx.globalAlpha = p.opacity;
        if (isRain) {
          ctx.strokeStyle = "rgba(180, 220, 255, 1)";
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + 1.5, p.y + p.len);
          ctx.stroke();
          p.y += p.speed;
          if (p.y > canvas.height) { p.y = -20; p.x = Math.random() * canvas.width; }
        } else {
          p.wobble += p.wobbleSpeed;
          ctx.fillStyle = "rgba(220, 235, 255, 1)";
          ctx.beginPath();
          ctx.arc(p.x + Math.sin(p.wobble) * 3, p.y, p.len * 0.4, 0, Math.PI * 2);
          ctx.fill();
          p.y += p.speed;
          p.x += Math.sin(p.wobble) * 0.5;
          if (p.y > canvas.height) { p.y = -10; p.x = Math.random() * canvas.width; }
        }
        ctx.restore();
      }
      animRef.current = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(animRef.current);
  }, [active, isRain, isSnow]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        inset: 0,
        pointerEvents: "none",
        zIndex: 10,
        mixBlendMode: "screen",
      }}
    />
  );
}

// ─────────────────────────────────────────────
// CCTV Grain Shader Overlay (Canvas)
// ─────────────────────────────────────────────
function GrainShaderOverlay({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; };
    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      const W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      // Film grain (noise)
      const imageData = ctx.createImageData(W, H);
      const data = imageData.data;
      for (let i = 0; i < data.length; i += 4) {
        const noise = (Math.random() - 0.5) * 18;
        data[i] = 128 + noise;
        data[i + 1] = 128 + noise;
        data[i + 2] = 128 + noise;
        data[i + 3] = Math.random() * 14;
      }
      ctx.putImageData(imageData, 0, 0);

      // Scanlines (subtle, only visible in bright areas via multiply)
      ctx.save();
      for (let y = 0; y < H; y += 4) {
        ctx.fillStyle = "rgba(0,0,0,0.04)";
        ctx.fillRect(0, y, W, 2);
      }
      ctx.restore();

      // Chromatic aberration vignette at edges
      const grad = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75);
      grad.addColorStop(0, "rgba(0,0,0,0)");
      grad.addColorStop(1, "rgba(0,0,0,0.45)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Red/blue fringe at corners (chromatic aberration simulation)
      const cornerGrad = ctx.createRadialGradient(W / 2, H / 2, H * 0.4, W / 2, H / 2, H * 0.9);
      cornerGrad.addColorStop(0, "rgba(255,0,0,0)");
      cornerGrad.addColorStop(1, "rgba(255,0,80,0.03)");
      ctx.fillStyle = cornerGrad;
      ctx.fillRect(0, 0, W, H);

      animRef.current = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(animRef.current); window.removeEventListener("resize", resize); };
  }, [active]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 5,
        mixBlendMode: "overlay",
        borderRadius: "inherit",
      }}
    />
  );
}

// ─────────────────────────────────────────────
// Signal Loss Static Component
// ─────────────────────────────────────────────
function SignalLoss({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    const draw = () => {
      const W = canvas.width, H = canvas.height;
      const imageData = ctx.createImageData(W, H);
      const data = imageData.data;
      for (let i = 0; i < data.length; i += 4) {
        const v = Math.random() > 0.5 ? Math.random() * 255 : 0;
        data[i] = v; data[i+1] = v; data[i+2] = v; data[i+3] = 220;
      }
      ctx.putImageData(imageData, 0, 0);
      // Horizontal glitch bars
      for (let g = 0; g < 3; g++) {
        const gy = Math.random() * H;
        ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.3})`;
        ctx.fillRect(0, gy, W, 2 + Math.random() * 8);
      }
      animRef.current = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(animRef.current);
  }, [active]);

  if (!active) return null;

  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 50, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      <canvas ref={canvasRef} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", borderRadius: "inherit" }} />
      <div style={{
        position: "relative",
        zIndex: 2,
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: "11px",
        letterSpacing: "0.3em",
        color: "rgba(255,255,255,0.9)",
        animation: "glitch 0.1s infinite",
        textShadow: "2px 0 #ff0040, -2px 0 #0040ff",
      }}>
        SEARCHING FOR SIGNAL...
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Feed Card (Sidebar List Item)
// ─────────────────────────────────────────────
function FeedCard({
  feed, active, onClick,
}: { feed: Feed; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        width: "100%",
        background: active ? "rgba(255,255,255,0.06)" : "transparent",
        border: "none",
        borderLeft: active ? "2px solid rgba(255,255,255,0.5)" : "2px solid transparent",
        padding: "10px 14px",
        cursor: "pointer",
        textAlign: "left",
        transition: "all 0.2s",
        borderRadius: "0 2px 2px 0",
      }}
      onMouseEnter={e => { if (!active) (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.03)"; }}
      onMouseLeave={e => { if (!active) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
    >
      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "11px", color: active ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.55)", letterSpacing: "0.05em" }}>
        {feed.title}
      </div>
      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "9px", color: "rgba(255,255,255,0.3)", marginTop: "2px", letterSpacing: "0.08em" }}>
        {feed.country.toUpperCase()}
      </div>
    </button>
  );
}

// ─────────────────────────────────────────────
// MAIN PAGE COMPONENT
// ─────────────────────────────────────────────
export default function Page() {
  // Travel Log state
  const [logState, logDispatch] = useReducer(travelLogReducer, { entries: [] }, (init) => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("travel-log");
      if (saved) return JSON.parse(saved);
    }
    return init;
  });

  const [currentFeedIndex, setCurrentFeedIndex] = useState(0);
  const [signalLoss, setSignalLoss] = useState(false);
  const [muted, setMuted] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [logOpen, setLogOpen] = useState(false);
  const [lowPower, setLowPower] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const visitStartRef = useRef<number>(Date.now());
  const audioCtxRef = useRef<AudioContext | null>(null);
  const ambientNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  const feed = FEEDS[currentFeedIndex];
  const weather = useWeather(feed.lat, feed.lng);
  const atmosphere = useAtmosphere(feed.timezone);

  // Low power mode detection
  useEffect(() => {
    if ("getBattery" in navigator) {
      (navigator as any).getBattery().then((b: any) => {
        if (b.level < 0.2 && !b.charging) setLowPower(true);
        b.addEventListener("levelchange", () => { if (b.level < 0.2 && !b.charging) setLowPower(true); });
      });
    }
  }, []);

  // Ambient audio synthesis
  const startAmbient = useCallback(() => {
    if (audioCtxRef.current) return;
    const ctx = new AudioContext();
    audioCtxRef.current = ctx;
    const gain = ctx.createGain();
    gain.gain.value = 0.12;
    gainRef.current = gain;

    // Brown noise via filtered white noise
    const bufferSize = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b = (b + 0.02 * white) / 1.02;
      data[i] = b * 3.5;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    // Wind frequency varies with weather wind speed (20Hz–200Hz range)
    const windFreq = 40 + (weather.windSpeed ?? 5) * 8;
    filter.frequency.value = windFreq;
    filter.Q.value = 0.8;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
    ambientNodeRef.current = src;
  }, [weather.windSpeed]);

  const stopAmbient = useCallback(() => {
    try { ambientNodeRef.current?.stop(); } catch {}
    audioCtxRef.current?.close();
    audioCtxRef.current = null;
  }, []);

  const handleMuteToggle = () => {
    if (muted) { startAmbient(); setMuted(false); } else { stopAmbient(); setMuted(true); }
  };

  // Update ambient filter on weather change
  useEffect(() => {
    if (audioCtxRef.current && gainRef.current) {
      const ctx = audioCtxRef.current;
      const freq = 40 + (weather.windSpeed ?? 5) * 8;
      // Can't easily retarget filter, ambient restarts on feed change anyway
      gainRef.current.gain.setTargetAtTime(0.12, ctx.currentTime, 0.5);
    }
  }, [weather.windSpeed]);

  // Feed switching with signal loss
  const switchFeed = useCallback((idx: number) => {
    if (idx === currentFeedIndex) return;
    // Log current session
    const duration = Math.round((Date.now() - visitStartRef.current) / 1000);
    if (duration > 3) {
      logDispatch({ type: "ADD_ENTRY", payload: {
        feedId: feed.id, title: feed.title,
        visitedAt: new Date().toISOString(), duration,
      }});
    }
    setSignalLoss(true);
    setTimeout(() => {
      setCurrentFeedIndex(idx);
      setSignalLoss(false);
      visitStartRef.current = Date.now();
    }, 420);
  }, [currentFeedIndex, feed]);

  // Hide browser cursor
  useEffect(() => { document.body.style.cursor = "none"; return () => { document.body.style.cursor = ""; }; }, []);

  const coords = feed.lat === 0 && feed.lng === 0
    ? "00°00\'00\"N / 00°00\'00\"E"
    : `${Math.abs(feed.lat).toFixed(2)}°${feed.lat >= 0 ? "N" : "S"} / ${Math.abs(feed.lng).toFixed(2)}°${feed.lng >= 0 ? "E" : "W"}`;

  return (
    <TravelLogContext.Provider value={{ state: logState, dispatch: logDispatch }}>
      <div style={{
        background: "#000",
        minHeight: "100vh",
        minWidth: "100vw",
        overflow: "hidden",
        fontFamily: "'JetBrains Mono', 'Roboto Mono', 'Courier New', monospace",
        cursor: "none",
        position: "relative",
      }}>
        <CrosshairCursor lat={feed.lat} lng={feed.lng} />
        <WeatherParticles condition={weather.condition} />

        {/* Global CSS */}
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:ital,wght@0,100..800;1,100..800&display=swap');
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body { background: #000; overflow: hidden; cursor: none !important; }
          ::-webkit-scrollbar { width: 3px; background: transparent; }
          ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 2px; }
          @keyframes glitch {
            0% { transform: translate(0); clip-path: inset(10% 0 80% 0); }
            20% { transform: translate(-2px, 1px); clip-path: inset(40% 0 40% 0); }
            40% { transform: translate(2px, -1px); clip-path: inset(70% 0 10% 0); }
            60% { transform: translate(-1px, 2px); clip-path: inset(20% 0 60% 0); }
            80% { transform: translate(1px, -2px); clip-path: inset(50% 0 30% 0); }
            100% { transform: translate(0); clip-path: inset(10% 0 80% 0); }
          }
          @keyframes blink { 0%,100% { opacity:1 } 50% { opacity:0.3 } }
          @keyframes fadeIn { from { opacity:0; transform:translateY(4px); } to { opacity:1; transform:translateY(0); } }
          .fade-in { animation: fadeIn 0.4s ease forwards; }
        `}</style>

        {/* ── MAIN LAYOUT ── */}
        <div style={{ display: "flex", height: "100vh", width: "100vw" }}>

          {/* ── SIDEBAR ── */}
          <div style={{
            width: sidebarOpen ? "220px" : "0",
            transition: "width 0.35s cubic-bezier(0.4,0,0.2,1)",
            overflow: "hidden",
            background: "rgba(0,0,0,0.95)",
            borderRight: "1px solid rgba(255,255,255,0.05)",
            flexShrink: 0,
            display: "flex",
            flexDirection: "column",
            zIndex: 20,
          }}>
            <div style={{ width: "220px", padding: "20px 0 10px 0" }}>
              <div style={{ padding: "0 14px 12px 14px", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                <div style={{ fontSize: "9px", letterSpacing: "0.25em", color: "rgba(255,255,255,0.3)" }}>WINDOW TO SOMEWHERE</div>
                <div style={{ fontSize: "8px", letterSpacing: "0.15em", color: "rgba(255,255,255,0.15)", marginTop: "2px" }}>v2.0 — {FEEDS.length} FEEDS</div>
              </div>
              <div style={{ padding: "10px 0", overflowY: "auto", maxHeight: "calc(100vh - 80px)" }}>
                {FEEDS.map((f, i) => (
                  <FeedCard key={f.id} feed={f} active={i === currentFeedIndex} onClick={() => { switchFeed(i); setSidebarOpen(false); }} />
                ))}
              </div>
            </div>
          </div>

          {/* ── VIDEO PANEL ── */}
          <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>

            {/* Video iframe */}
            <div style={{
              position: "absolute", inset: 0,
              filter: atmosphere.cssFilter,
              transition: "filter 2s ease",
            }}>
              <iframe
                ref={iframeRef}
                key={feed.youtubeId}
                src={`https://www.youtube.com/embed/${feed.youtubeId}?autoplay=1&mute=${muted ? 1 : 0}&loop=1&controls=0&playlist=${feed.youtubeId}&modestbranding=1&rel=0`}
                allow="autoplay; fullscreen"
                style={{ width: "100%", height: "100%", border: "none", display: "block" }}
                title={feed.title}
              />
            </div>

            {/* CCTV Grain Shader */}
            {!lowPower && <GrainShaderOverlay active={!signalLoss} />}

            {/* Signal Loss */}
            <SignalLoss active={signalLoss} />

            {/* ── TOP BAR ── */}
            <div style={{
              position: "absolute", top: 0, left: 0, right: 0,
              padding: "16px 20px",
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "space-between",
              zIndex: 15,
              background: "linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0) 100%)",
              pointerEvents: "none",
            }}>
              {/* Left — menu + title */}
              <div style={{ display: "flex", alignItems: "center", gap: "14px", pointerEvents: "all" }}>
                <button
                  onClick={() => setSidebarOpen(!sidebarOpen)}
                  style={{ background: "none", border: "1px solid rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.7)", padding: "5px 8px", cursor: "none", fontSize: "9px", letterSpacing: "0.15em", borderRadius: "2px" }}
                >
                  {sidebarOpen ? "CLOSE" : "FEEDS"}
                </button>
                <div>
                  <div style={{ fontSize: "11px", letterSpacing: "0.12em", color: "rgba(255,255,255,0.8)" }}>{feed.title}</div>
                  <div style={{ fontSize: "9px", color: "rgba(255,255,255,0.35)", letterSpacing: "0.1em", marginTop: "1px" }}>{feed.subtitle.toUpperCase()}</div>
                </div>
              </div>

              {/* Right — live clock */}
              <div style={{ pointerEvents: "none" }}>
                <LiveClock timezone={feed.timezone} />
              </div>
            </div>

            {/* ── BOTTOM PASSPORT BAR ── */}
            <div style={{
              position: "absolute", bottom: 0, left: 0, right: 0,
              padding: "12px 20px 16px 20px",
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              zIndex: 15,
              background: "linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0) 100%)",
            }}>
              {/* Left: Coords + Weather */}
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <div style={{ fontSize: "9px", letterSpacing: "0.15em", color: "rgba(255,255,255,0.3)" }}>
                  {coords}
                </div>
                {!weather.loading && (
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <div style={{ fontSize: "9px", letterSpacing: "0.1em", color: "rgba(255,255,255,0.5)" }}>
                      {weather.condition.toUpperCase()} · {weather.temp}°C
                    </div>
                    <div style={{ fontSize: "9px", color: "rgba(255,255,255,0.25)", letterSpacing: "0.08em" }}>
                      💨 {weather.windSpeed}m/s
                    </div>
                  </div>
                )}
                <div style={{
                  display: "inline-block",
                  padding: "2px 6px",
                  border: "1px solid rgba(255,255,255,0.1)",
                  fontSize: "8px",
                  letterSpacing: "0.2em",
                  color: "rgba(255,255,255,0.4)",
                  borderRadius: "1px",
                }}>
                  {atmosphere.vibeLabel}
                </div>
              </div>

              {/* Center: REC dot */}
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <div style={{ width: "5px", height: "5px", borderRadius: "50%", background: "#ff3030", animation: "blink 2s infinite" }} />
                <div style={{ fontSize: "8px", letterSpacing: "0.2em", color: "rgba(255,255,255,0.3)" }}>LIVE</div>
              </div>

              {/* Right: Controls */}
              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                {lowPower && (
                  <div style={{ fontSize: "8px", color: "rgba(255,180,0,0.6)", letterSpacing: "0.1em" }}>LOW PWR</div>
                )}
                <button
                  onClick={() => setLogOpen(!logOpen)}
                  style={{ background: "none", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.45)", padding: "4px 8px", cursor: "none", fontSize: "8px", letterSpacing: "0.15em", borderRadius: "2px" }}
                >
                  LOG ({logState.entries.length})
                </button>
                <button
                  onClick={handleMuteToggle}
                  style={{
                    background: muted ? "transparent" : "rgba(255,255,255,0.08)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    color: muted ? "rgba(255,255,255,0.35)" : "rgba(255,255,255,0.75)",
                    padding: "4px 8px",
                    cursor: "none",
                    fontSize: "8px",
                    letterSpacing: "0.15em",
                    borderRadius: "2px",
                    transition: "all 0.2s",
                  }}
                >
                  {muted ? "TAP TO UNMUTE" : "◆ AMBIENT ON"}
                </button>
              </div>
            </div>

            {/* ── TRAVEL LOG PANEL ── */}
            {logOpen && (
              <div className="fade-in" style={{
                position: "absolute",
                bottom: "60px",
                right: "20px",
                width: "280px",
                maxHeight: "300px",
                background: "rgba(0,0,0,0.92)",
                border: "1px solid rgba(255,255,255,0.07)",
                borderRadius: "3px",
                zIndex: 30,
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
              }}>
                <div style={{ padding: "10px 14px", borderBottom: "1px solid rgba(255,255,255,0.05)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ fontSize: "8px", letterSpacing: "0.2em", color: "rgba(255,255,255,0.4)" }}>TRAVEL LOG</div>
                  <button onClick={() => logDispatch({ type: "CLEAR" })} style={{ background: "none", border: "none", color: "rgba(255,80,80,0.5)", fontSize: "8px", cursor: "none", letterSpacing: "0.1em" }}>CLEAR</button>
                </div>
                <div style={{ overflowY: "auto", flex: 1 }}>
                  {logState.entries.length === 0 && (
                    <div style={{ padding: "16px", fontSize: "9px", color: "rgba(255,255,255,0.2)", textAlign: "center" }}>No journeys recorded.</div>
                  )}
                  {logState.entries.map((e, i) => (
                    <div key={i} style={{ padding: "8px 14px", borderBottom: "1px solid rgba(255,255,255,0.03)" }}>
                      <div style={{ fontSize: "9px", color: "rgba(255,255,255,0.6)", letterSpacing: "0.05em" }}>{e.title}</div>
                      <div style={{ fontSize: "8px", color: "rgba(255,255,255,0.25)", marginTop: "2px", letterSpacing: "0.05em" }}>
                        {new Date(e.visitedAt).toLocaleString()} · {e.duration}s
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Corner watermark */}
            <div style={{ position: "absolute", top: "16px", right: "160px", zIndex: 15, pointerEvents: "none" }}>
              <div style={{ fontSize: "7px", letterSpacing: "0.3em", color: "rgba(255,255,255,0.12)" }}>WINDOW TO SOMEWHERE</div>
            </div>
          </div>
        </div>
      </div>
    </TravelLogContext.Provider>
  );
}
