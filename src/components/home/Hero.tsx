"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { CITIES, clock, DAY, nigeriaNow, solarOutput, sunElevation, sunTimes, type City } from "@/lib/sun";
import { ArrowIcon } from "../icons";
import { SolarSky, type SkyState } from "./SolarSky";

const ARRAY_KW = 5;
const CHART_W = 600;
const CHART_H = 64;

interface View {
  minute: number;
  dayOfYear: number;
  live: boolean;
}

const skyAt = (minute: number, dayOfYear: number, city: City): SkyState => {
  const { rise, set } = sunTimes(dayOfYear, city);
  return { elevation: sunElevation(minute, dayOfYear, city), track: Math.min(1, Math.max(0, (minute - rise) / (set - rise))) };
};

function gap(minutes: number) {
  const m = (minutes + DAY) % DAY;
  return m < 60 ? `${m}min` : `${Math.floor(m / 60)}h ${m % 60}min`;
}

export function Hero({ line1, line2, text }: { line1: string; line2: string; text: string }) {
  const [city, setCity] = useState(CITIES[0]);
  // The server cannot know the visitor's moment, so the page arrives at first light and moves to now.
  const [view, setView] = useState<View>({ minute: 385, dayOfYear: 172, live: false });
  const sky = useRef<SkyState>(skyAt(385, 172, CITIES[0]));
  const frame = useRef(0);

  const show = useCallback((next: View, at: City) => {
    sky.current = skyAt(next.minute, next.dayOfYear, at);
    setView(next);
  }, []);

  /** Sweeps the clock from one moment to the present. */
  const sweepToNow = useCallback(
    (from: number, at: City, ms: number) => {
      cancelAnimationFrame(frame.current);
      const now = nigeriaNow();
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const distance = now.minute - from;
      const start = performance.now();
      const step = (t: number) => {
        const p = reduce ? 1 : Math.min(1, Math.max(0, (t - start) / ms));
        const eased = 1 - (1 - p) ** 4;
        show({ minute: from + distance * eased, dayOfYear: now.dayOfYear, live: p === 1 }, at);
        if (p < 1) frame.current = requestAnimationFrame(step);
      };
      frame.current = requestAnimationFrame(step);
    },
    [show],
  );

  useEffect(() => {
    const now = nigeriaNow();
    const { rise, set } = sunTimes(now.dayOfYear, CITIES[0]);
    // By day the sun rises to its place; after dark it sets first.
    sweepToNow(now.minute > set - 60 ? set - 90 : now.minute < rise ? 0 : rise - 25, CITIES[0], 3200);
    return () => cancelAnimationFrame(frame.current);
  }, [sweepToNow]);

  // Keeps up with the clock while the page stays open.
  useEffect(() => {
    if (!view.live) return;
    const t = setInterval(() => show({ ...nigeriaNow(), live: true }, city), 30_000);
    return () => clearInterval(t);
  }, [view.live, city, show]);

  const { rise, set } = sunTimes(view.dayOfYear, city);
  const elevation = sunElevation(view.minute, view.dayOfYear, city);
  const kw = solarOutput(ARRAY_KW, elevation);
  const minute = Math.round(view.minute);
  const status =
    elevation > 0
      ? `${ARRAY_KW}kW of panels in ${city.name} would be making about ${kw.toFixed(1)}kW`
      : `Dark in ${city.name}. Batteries carry the load until sunrise in ${gap(rise - minute)}`;

  const xy = (m: number) => {
    const out = solarOutput(1, sunElevation(m, view.dayOfYear, city));
    return [(m / DAY) * CHART_W, CHART_H - 3 - out * (CHART_H - 12) * 1.2] as const;
  };
  const curve = Array.from({ length: 73 }, (_, i) => xy(i * 20).map((n) => n.toFixed(1)).join(" "));
  const [mx, my] = xy(view.minute);

  return (
    <section className="hero-sky">
      <SolarSky state={sky} />
      <div className="hero-sky-shade" aria-hidden="true" />
      <div className="page-shell hero-sky-inner">
        <h1>
          <span className="hero-line">
            <span>{line1}</span>
          </span>{" "}
          <span className="hero-line">
            <span>{line2}</span>
          </span>
        </h1>
        <div className="hero-sky-row">
          <p>{text}</p>
          <div className="hero-actions">
            <Link className="button button-light" href="/products">
              Shop products <ArrowIcon />
            </Link>
            <Link className="button button-outline-light" href="/tools/solar-calculator">
              Size my system
            </Link>
          </div>
        </div>

        <div className="sun-panel">
          <div className="sun-read">
            <strong>{clock(minute)}</strong>
            <span>{status}</span>
          </div>
          <div className="sun-track">
            <svg viewBox={`0 0 ${CHART_W} ${CHART_H}`} preserveAspectRatio="none" aria-hidden="true">
              <path className="sun-area" d={`M0 ${CHART_H} L${curve.join(" L")} L${CHART_W} ${CHART_H}Z`} />
              <path className="sun-curve" d={`M${curve.join(" L")}`} />
            </svg>
            <i className={elevation > 0 ? "sun-dot is-up" : "sun-dot"} style={{ left: `${(mx / CHART_W) * 100}%`, top: `${(my / CHART_H) * 100}%` }} aria-hidden="true" />
            <input
              type="range"
              min={0}
              max={DAY - 1}
              step={5}
              value={minute}
              aria-label="Time of day"
              aria-valuetext={`${clock(minute)}. ${status}`}
              onChange={(e) => {
                cancelAnimationFrame(frame.current);
                show({ ...view, minute: Number(e.target.value), live: false }, city);
              }}
            />
            <div className="sun-times" aria-hidden="true">
              <span style={{ left: `${(rise / DAY) * 100}%` }}>{clock(rise)}</span>
              <span style={{ left: `${(set / DAY) * 100}%` }}>{clock(set)}</span>
            </div>
          </div>
          <div className="sun-tools">
            <label>
              <span className="sr-only">City</span>
              <select
                value={city.name}
                onChange={(e) => {
                  const next = CITIES.find((c) => c.name === e.target.value) ?? CITIES[0];
                  setCity(next);
                  show(view, next);
                }}
              >
                {CITIES.map((c) => (
                  <option key={c.name}>{c.name}</option>
                ))}
              </select>
            </label>
            <button type="button" onClick={() => sweepToNow(view.minute, city, 1200)} disabled={view.live}>
              {view.live ? "Live" : "Back to now"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
