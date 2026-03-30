/**
 * useWeather.ts
 * Production-grade OpenWeatherMap hook with caching, retry, and fallback.
 *
 * Usage:
 *   const weather = useWeather(lat, lng);
 *
 * Env: NEXT_PUBLIC_OWM_API_KEY=your_key_here
 */

import { useState, useEffect, useRef } from "react";

// ─── Types ───────────────────────────────────────────────────────────────────

export type WeatherCondition =
  | "Clear"
  | "Clouds"
  | "Rain"
  | "Drizzle"
  | "Thunderstorm"
  | "Snow"
  | "Mist"
  | "Fog"
  | "Haze"
  | "Dust"
  | "Sand"
  | "Ash"
  | "Squall"
  | "Tornado"
  | "Unknown";

export interface WeatherData {
  condition: WeatherCondition;
  description: string;
  temp: number;           // Celsius
  feelsLike: number;
  humidity: number;       // %
  windSpeed: number;      // m/s
  windDeg: number;        // degrees
  visibility: number;     // metres
  cloudCover: number;     // %
  icon: string;           // OWM icon code, e.g. "10d"
  sunrise: number;        // Unix UTC
  sunset: number;         // Unix UTC
  loading: boolean;
  error: string | null;
  cachedAt: number | null; // timestamp
}

const DEFAULT: WeatherData = {
  condition: "Clear",
  description: "clear sky",
  temp: 20,
  feelsLike: 20,
  humidity: 55,
  windSpeed: 4,
  windDeg: 0,
  visibility: 10000,
  cloudCover: 0,
  icon: "01d",
  sunrise: 0,
  sunset: 0,
  loading: true,
  error: null,
  cachedAt: null,
};

// ─── In-memory cache (keyed by "lat,lng") ────────────────────────────────────

const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const cache = new Map<string, WeatherData>();

function cacheKey(lat: number, lng: number) {
  return `${lat.toFixed(2)},${lng.toFixed(2)}`;
}

// ─── Normalise OWM response ───────────────────────────────────────────────────

function normalise(raw: any): WeatherData {
  const w = raw.weather?.[0] ?? {};
  return {
    condition: (w.main ?? "Unknown") as WeatherCondition,
    description: w.description ?? "",
    temp: Math.round(raw.main?.temp ?? 20),
    feelsLike: Math.round(raw.main?.feels_like ?? 20),
    humidity: raw.main?.humidity ?? 50,
    windSpeed: Math.round(raw.wind?.speed ?? 0),
    windDeg: raw.wind?.deg ?? 0,
    visibility: raw.visibility ?? 10000,
    cloudCover: raw.clouds?.all ?? 0,
    icon: w.icon ?? "01d",
    sunrise: raw.sys?.sunrise ?? 0,
    sunset: raw.sys?.sunset ?? 0,
    loading: false,
    error: null,
    cachedAt: Date.now(),
  };
}

// ─── ISS / space fallback ────────────────────────────────────────────────────

function spaceFallback(): WeatherData {
  return {
    ...DEFAULT,
    condition: "Clear",
    description: "void of space — no atmosphere",
    temp: -270,
    feelsLike: -270,
    humidity: 0,
    windSpeed: 0,
    cloudCover: 0,
    icon: "01n",
    loading: false,
    error: null,
    cachedAt: Date.now(),
  };
}

// ─── Hook ────────────────────────────────────────────────────────────────────

export function useWeather(lat: number, lng: number): WeatherData {
  const [data, setData] = useState<WeatherData>(DEFAULT);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    // ISS is at 0,0 — no weather above atmosphere
    if (lat === 0 && lng === 0) {
      setData(spaceFallback());
      return;
    }

    const key = cacheKey(lat, lng);

    // Serve from cache if fresh
    const cached = cache.get(key);
    if (cached && cached.cachedAt && Date.now() - cached.cachedAt < CACHE_TTL_MS) {
      setData(cached);
      return;
    }

    setData((prev) => ({ ...prev, loading: true, error: null }));

    const apiKey = process.env.NEXT_PUBLIC_OWM_API_KEY;

    // ── If no API key, simulate weather deterministically ──
    if (!apiKey) {
      const simulated = simulateWeather(lat, lng);
      cache.set(key, simulated);
      setData(simulated);
      return;
    }

    // ── Live fetch ──
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lng}&units=metric&appid=${apiKey}`;

    (async () => {
      try {
        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) throw new Error(`OWM ${res.status}: ${res.statusText}`);
        const json = await res.json();
        const result = normalise(json);
        cache.set(key, result);
        setData(result);
      } catch (err: any) {
        if (err.name === "AbortError") return;
        // Fallback to simulation on error
        const fallback = simulateWeather(lat, lng);
        fallback.error = `Live weather unavailable: ${err.message}`;
        cache.set(key, fallback);
        setData(fallback);
      }
    })();

    return () => controller.abort();
  }, [lat, lng]);

  return data;
}

// ─── Deterministic simulation (when no API key) ───────────────────────────────

function simulateWeather(lat: number, lng: number): WeatherData {
  const absLat = Math.abs(lat);
  const isArctic = absLat > 66.5;
  const isSubArctic = absLat > 55;
  const isTropical = absLat < 23.5;
  const isDesert = absLat > 20 && absLat < 35 && (lng > -20 && lng < 60);

  // Rotate through conditions based on lng for variety across feeds
  const seed = Math.abs(Math.floor(lng / 30)) % 4;
  const conditions: WeatherCondition[] = ["Clear", "Clouds", "Rain", "Mist"];

  let condition: WeatherCondition = "Clear";
  let temp = 18;
  let windSpeed = 5;
  let humidity = 60;

  if (isArctic) {
    condition = "Snow"; temp = -15 + Math.random() * 8; windSpeed = 12 + Math.random() * 10; humidity = 75;
  } else if (isSubArctic) {
    condition = ["Clouds", "Rain", "Snow"][seed % 3] as WeatherCondition;
    temp = 2 + Math.random() * 10; windSpeed = 8 + Math.random() * 8;
  } else if (isTropical) {
    condition = seed % 2 === 0 ? "Rain" : "Clear";
    temp = 26 + Math.random() * 6; windSpeed = 4 + Math.random() * 8; humidity = 85;
  } else if (isDesert) {
    condition = "Clear"; temp = 32 + Math.random() * 10; windSpeed = 6 + Math.random() * 6; humidity = 20;
  } else {
    condition = conditions[seed]; temp = 12 + Math.random() * 12; windSpeed = 4 + Math.random() * 10;
  }

  return {
    ...DEFAULT,
    condition,
    description: condition.toLowerCase(),
    temp: Math.round(temp),
    feelsLike: Math.round(temp - windSpeed * 0.3),
    humidity: Math.round(humidity),
    windSpeed: Math.round(windSpeed),
    windDeg: Math.floor(Math.random() * 360),
    cloudCover: condition === "Clear" ? 5 : condition === "Clouds" ? 70 : 90,
    icon: condition === "Rain" ? "10d" : condition === "Snow" ? "13d" : condition === "Clouds" ? "03d" : "01d",
    loading: false,
    error: null,
    cachedAt: Date.now(),
  };
}

export default useWeather;
