"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { formatNaira } from "@/lib/format";
import { useCart } from "./cart";
import { ArrowIcon, CheckIcon, MinusIcon, PlusIcon, TrashIcon } from "./icons";
import { EnquiryForm } from "./EnquiryForm";

export interface CalcProduct {
  id: number;
  slug: string;
  name: string;
  category: string;
  powerKw: number | null;
  capacityKwh: number | null;
  voltage: string;
  type: string;
  priceKobo: number | null;
  purchasable: boolean;
}

interface Appliance {
  key: string;
  name: string;
  watts: number;
  qty: number;
  day: number;
  night: number;
  duty: number; // fraction of time actually drawing power (fridges cycle)
}

const PRESETS: { name: string; watts: number; duty: number }[] = [
  { name: "LED bulb", watts: 10, duty: 1 },
  { name: "Ceiling fan", watts: 75, duty: 1 },
  { name: "Standing fan", watts: 55, duty: 1 },
  { name: "TV (32–43\")", watts: 70, duty: 1 },
  { name: "TV (50–65\")", watts: 140, duty: 1 },
  { name: "Decoder / Wi-Fi router", watts: 20, duty: 1 },
  { name: "Laptop", watts: 65, duty: 1 },
  { name: "Desktop + monitor", watts: 200, duty: 1 },
  { name: "Refrigerator", watts: 150, duty: 0.45 },
  { name: "Chest freezer", watts: 200, duty: 0.5 },
  { name: "1HP inverter AC", watts: 900, duty: 0.7 },
  { name: "1.5HP inverter AC", watts: 1300, duty: 0.7 },
  { name: "Washing machine", watts: 500, duty: 0.6 },
  { name: "Pumping machine (0.75–1HP)", watts: 850, duty: 1 },
  { name: "Microwave", watts: 1200, duty: 1 },
  { name: "Electric iron", watts: 1000, duty: 0.6 },
  { name: "Blender", watts: 400, duty: 1 },
  { name: "CCTV (4 cameras + DVR)", watts: 45, duty: 1 },
  { name: "POS / phone charging", watts: 15, duty: 1 },
  { name: "Printer / photocopier", watts: 350, duty: 0.3 },
];

const STARTER: Appliance[] = [
  { key: "a1", name: "LED bulb", watts: 10, qty: 10, day: 0, night: 6, duty: 1 },
  { key: "a2", name: "Ceiling fan", watts: 75, qty: 3, day: 6, night: 8, duty: 1 },
  { key: "a3", name: "TV (32–43\")", watts: 70, qty: 1, day: 4, night: 4, duty: 1 },
  { key: "a4", name: "Decoder / Wi-Fi router", watts: 20, qty: 2, day: 10, night: 6, duty: 1 },
  { key: "a5", name: "Refrigerator", watts: 150, qty: 1, day: 12, night: 12, duty: 0.45 },
];

const REGIONS = [
  { v: 5.8, l: "North (e.g. Kano, Maiduguri, Sokoto)" },
  { v: 5.4, l: "North-Central (e.g. Abuja, Jos, Makurdi)" },
  { v: 4.8, l: "South-West (e.g. Lagos, Ibadan)" },
  { v: 4.4, l: "South-South / South-East (e.g. PH, Enugu)" },
];

const INVERTER_SIZES = [1.5, 3.6, 5, 6, 8, 10, 12, 15, 20, 30, 50];
const PANEL_W = 550;

export function SolarCalculator({ products, whatsapp, brand }: { products: CalcProduct[]; whatsapp: string; brand: string }) {
  const [items, setItems] = useState<Appliance[]>(STARTER);
  const [psh, setPsh] = useState(5.4);
  const [simultaneity, setSimultaneity] = useState(0.7);
  const [autonomy, setAutonomy] = useState(1);
  const [added, setAdded] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const { add } = useCart();

  const r = useMemo(() => {
    const connected = items.reduce((s, a) => s + a.watts * a.qty, 0);
    const daily = items.reduce((s, a) => s + a.watts * a.qty * (a.day + a.night) * a.duty, 0) / 1000;
    const night = items.reduce((s, a) => s + a.watts * a.qty * a.night * a.duty, 0) / 1000;
    const peak = Math.max(connected * simultaneity, items.reduce((m, a) => Math.max(m, a.watts * a.qty), 0));
    const invNeeded = (peak * 1.25) / 1000;
    const inverterKw = INVERTER_SIZES.find((s) => s >= invNeeded) ?? Math.ceil(invNeeded / 10) * 10;
    const voltage = inverterKw <= 3.6 ? "24V" : "48V";
    const batteryKwh = (night * autonomy) / 0.9 / 0.92;
    const pvKw = Math.max(daily / (psh * 0.75), batteryKwh / (psh * 0.75) * 0.6);
    const panels = Math.max(1, Math.ceil((pvKw * 1000) / PANEL_W));
    return { connected, daily, night, peak, inverterKw, voltage, batteryKwh, pvKw, panels };
  }, [items, psh, simultaneity, autonomy]);

  const matches = useMemo(() => {
    const inverters = products
      .filter((p) => p.category === "inverters" && p.powerKw != null && p.powerKw >= r.inverterKw && (r.voltage === "24V" ? true : p.voltage.startsWith("48")))
      .sort((a, b) => a.powerKw! - b.powerKw!);
    const inverter = inverters.find((p) => p.type === "Hybrid") ?? inverters[0];
    const battVoltage = r.voltage === "24V" ? "25.6" : "51.2";
    const batts = products
      .filter((p) => p.category === "lithium-batteries" && p.capacityKwh && p.voltage.startsWith(battVoltage))
      .sort((a, b) => a.capacityKwh! - b.capacityKwh!);
    let battery: { p: CalcProduct; qty: number } | undefined;
    if (r.batteryKwh > 0 && batts.length) {
      // Choose the option with the least wasted capacity, preferring fewer units.
      battery = batts
        .map((p) => ({ p, qty: Math.max(1, Math.ceil(r.batteryKwh / p.capacityKwh!)) }))
        .sort((a, b) => a.qty * a.p.capacityKwh! - b.qty * b.p.capacityKwh! || a.qty - b.qty)[0];
    }
    const panel =
      products.filter((p) => p.category === "solar-panels" && p.powerKw).sort((a, b) => b.powerKw! - a.powerKw!)[0] ?? undefined;
    const panelQty = panel ? Math.max(1, Math.ceil((r.pvKw * 1000) / (panel.powerKw! * 1000))) : 0;
    const lines = [
      inverter && { p: inverter, qty: 1 },
      battery,
      panel && { p: panel, qty: panelQty },
    ].filter(Boolean) as { p: CalcProduct; qty: number }[];
    const allPriced = lines.length > 0 && lines.every((l) => l.p.purchasable && l.p.priceKobo != null);
    const total = lines.reduce((s, l) => s + (l.p.priceKobo ?? 0) * l.qty, 0);
    return { lines, allPriced, total };
  }, [products, r]);

  const update = (key: string, patch: Partial<Appliance>) => setItems((cur) => cur.map((a) => (a.key === key ? { ...a, ...patch } : a)));
  const addPreset = (name: string) => {
    const p = PRESETS.find((x) => x.name === name);
    if (!p) return;
    setItems((cur) => [...cur, { key: `a${Date.now()}`, name: p.name, watts: p.watts, duty: p.duty, qty: 1, day: 4, night: 2 }]);
  };

  const summary = [
    `Solar calculator result:`,
    `Inverter: ${r.inverterKw}kW (${r.voltage})`,
    `Battery: ~${r.batteryKwh.toFixed(1)}kWh usable storage`,
    `Solar: ~${r.pvKw.toFixed(1)}kWp (${r.panels} × ${PANEL_W}W panels)`,
    `Daily use ~${r.daily.toFixed(1)}kWh, night ~${r.night.toFixed(1)}kWh, peak ~${Math.round(r.peak)}W`,
    `Appliances: ${items.map((a) => `${a.qty}× ${a.name} (${a.watts}W, ${a.day}h day/${a.night}h night)`).join("; ")}`,
  ].join("\n");

  return (
    <div className="calc-layout">
      <div className="calc-panel">
        <div className="calc-head">
          <h2>1. Your appliances</h2>
          <p>Adjust quantities and the hours each is used during the day (solar) and at night (battery).</p>
        </div>
        <div className="calc-table" role="table" aria-label="Appliances">
          <div className="calc-row calc-row-head" role="row">
            <span role="columnheader">Appliance</span>
            <span role="columnheader">Watts</span>
            <span role="columnheader">Qty</span>
            <span role="columnheader">Day hrs</span>
            <span role="columnheader">Night hrs</span>
            <span role="columnheader">
              <span className="sr-only">Remove</span>
            </span>
          </div>
          {items.map((a) => (
            <div className="calc-row" role="row" key={a.key}>
              <span role="cell" className="calc-name">
                {a.name}
              </span>
              <span role="cell">
                <input aria-label={`${a.name} watts`} inputMode="numeric" value={a.watts} onChange={(e) => update(a.key, { watts: Math.min(20000, Number(e.target.value.replace(/\D/g, "")) || 0) })} />
              </span>
              <span role="cell" className="calc-qty">
                <button type="button" aria-label="Fewer" onClick={() => update(a.key, { qty: Math.max(1, a.qty - 1) })}>
                  <MinusIcon size={14} />
                </button>
                <b>{a.qty}</b>
                <button type="button" aria-label="More" onClick={() => update(a.key, { qty: Math.min(99, a.qty + 1) })}>
                  <PlusIcon size={14} />
                </button>
              </span>
              <span role="cell">
                <select aria-label={`${a.name} daytime hours`} value={a.day} onChange={(e) => update(a.key, { day: Number(e.target.value) })}>
                  {Array.from({ length: 13 }, (_, i) => (
                    <option key={i} value={i}>
                      {i}
                    </option>
                  ))}
                </select>
              </span>
              <span role="cell">
                <select aria-label={`${a.name} night hours`} value={a.night} onChange={(e) => update(a.key, { night: Number(e.target.value) })}>
                  {Array.from({ length: 13 }, (_, i) => (
                    <option key={i} value={i}>
                      {i}
                    </option>
                  ))}
                </select>
              </span>
              <span role="cell">
                <button type="button" className="nav-icon" aria-label={`Remove ${a.name}`} onClick={() => setItems((cur) => cur.filter((x) => x.key !== a.key))}>
                  <TrashIcon size={16} />
                </button>
              </span>
            </div>
          ))}
        </div>
        <label className="calc-add">
          <span>Add an appliance</span>
          <select value="" onChange={(e) => addPreset(e.target.value)}>
            <option value="">Choose…</option>
            {PRESETS.map((p) => (
              <option key={p.name} value={p.name}>
                {p.name} ({p.watts}W)
              </option>
            ))}
          </select>
        </label>

        <div className="calc-head">
          <h2>2. Your site</h2>
        </div>
        <div className="calc-options">
          <label>
            <span>Where is the system?</span>
            <select value={psh} onChange={(e) => setPsh(Number(e.target.value))}>
              {REGIONS.map((x) => (
                <option key={x.v} value={x.v}>
                  {x.l}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>How much runs at the same time?</span>
            <select value={simultaneity} onChange={(e) => setSimultaneity(Number(e.target.value))}>
              <option value={0.5}>About half</option>
              <option value={0.7}>Most things (typical)</option>
              <option value={1}>Everything at once</option>
            </select>
          </label>
          <label>
            <span>Backup on a cloudy day / no grid</span>
            <select value={autonomy} onChange={(e) => setAutonomy(Number(e.target.value))}>
              <option value={1}>One night</option>
              <option value={1.5}>One night + extra reserve</option>
              <option value={2}>Two nights</option>
            </select>
          </label>
        </div>
      </div>

      <aside className="calc-result" aria-live="polite">
        <span className="eyebrow eyebrow-light">YOUR RECOMMENDED SYSTEM</span>
        <div className="calc-big">
          <div>
            <small>Inverter</small>
            <strong>{r.inverterKw}kW</strong>
            <em>{r.voltage} hybrid</em>
          </div>
          <div>
            <small>Battery</small>
            <strong>{r.batteryKwh < 0.1 ? "None" : `${r.batteryKwh.toFixed(1)}kWh`}</strong>
            <em>LiFePO4 usable</em>
          </div>
          <div>
            <small>Solar</small>
            <strong>{r.pvKw.toFixed(1)}kWp</strong>
            <em>
              ≈{r.panels} × {PANEL_W}W
            </em>
          </div>
        </div>
        <dl className="calc-stats">
          <div>
            <dt>Daily energy</dt>
            <dd>{r.daily.toFixed(1)} kWh</dd>
          </div>
          <div>
            <dt>Night (battery) energy</dt>
            <dd>{r.night.toFixed(1)} kWh</dd>
          </div>
          <div>
            <dt>Estimated peak load</dt>
            <dd>{Math.round(r.peak).toLocaleString()} W</dd>
          </div>
        </dl>

        {matches.lines.length > 0 && (
          <div className="calc-match">
            <h3>Matching products</h3>
            <ul>
              {matches.lines.map((l) => (
                <li key={l.p.id}>
                  <Link href={`/products/${l.p.slug}`}>
                    {l.qty} × {l.p.name}
                  </Link>
                  <b>{l.p.priceKobo != null && l.p.purchasable ? formatNaira(l.p.priceKobo * l.qty) : "On request"}</b>
                </li>
              ))}
            </ul>
            {matches.allPriced && (
              <p className="calc-total">
                Equipment estimate <strong>{formatNaira(matches.total)}</strong>
              </p>
            )}
            <small>Excludes mounting, cabling, protection and installation.</small>
          </div>
        )}

        <div className="calc-actions">
          {matches.allPriced && (
            <button
              type="button"
              className="button button-light button-block"
              onClick={() => {
                matches.lines.forEach((l) =>
                  add({ productId: l.p.id, slug: l.p.slug, name: l.p.name, priceKobo: l.p.priceKobo!, category: l.p.category }, l.qty),
                );
                setAdded(true);
              }}
            >
              {added ? (
                <>
                  <CheckIcon /> Added to cart
                </>
              ) : (
                <>
                  Add this system to cart <ArrowIcon />
                </>
              )}
            </button>
          )}
          <button type="button" className="button button-outline-light button-block" onClick={() => setShowForm((s) => !s)}>
            Get it checked by an engineer (free)
          </button>
        </div>
        <p className="calc-note">
          Estimates use typical efficiencies and sun hours. Motor loads (pumps, older ACs) can need a larger inverter for
          start-up surge. Our team will confirm before you buy.
        </p>
      </aside>

      {showForm && (
        <div className="calc-form quote-card">
          <EnquiryForm
            type="calculator"
            whatsapp={whatsapp}
            brand={brand}
            title="SEND MY RESULT TO THE TEAM"
            submitLabel="Send for free check"
            defaults={{
              productInterest: `${r.inverterKw}kW ${r.voltage} inverter, ${r.batteryKwh.toFixed(1)}kWh battery, ${r.panels} × ${PANEL_W}W panels`,
              message: summary,
            }}
          />
        </div>
      )}
    </div>
  );
}
