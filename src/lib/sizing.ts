/** Solar sizing sums shared by the full calculator and the homepage planner. */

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

export interface Load {
  watts: number;
  qty: number;
  day: number;
  night: number;
  duty: number; // fraction of time actually drawing power (fridges cycle)
}

export interface SystemSize {
  connected: number;
  daily: number;
  night: number;
  peak: number;
  inverterKw: number;
  voltage: string;
  batteryKwh: number;
  pvKw: number;
  panels: number;
}

export interface SystemLine {
  p: CalcProduct;
  qty: number;
}

const INVERTER_SIZES = [1.5, 3.6, 5, 6, 8, 10, 12, 15, 20, 30, 50];
export const PANEL_W = 550;

export function sizeSystem(items: Load[], { psh = 5.4, simultaneity = 0.7, autonomy = 1 } = {}): SystemSize {
  const connected = items.reduce((s, a) => s + a.watts * a.qty, 0);
  const daily = items.reduce((s, a) => s + a.watts * a.qty * (a.day + a.night) * a.duty, 0) / 1000;
  const night = items.reduce((s, a) => s + a.watts * a.qty * a.night * a.duty, 0) / 1000;
  const peak = Math.max(connected * simultaneity, items.reduce((m, a) => Math.max(m, a.watts * a.qty), 0));
  const invNeeded = (peak * 1.25) / 1000;
  const inverterKw = INVERTER_SIZES.find((s) => s >= invNeeded) ?? Math.ceil(invNeeded / 10) * 10;
  const voltage = inverterKw <= 3.6 ? "24V" : "48V";
  const batteryKwh = (night * autonomy) / 0.9 / 0.92;
  const pvKw = Math.max(daily / (psh * 0.75), (batteryKwh / (psh * 0.75)) * 0.6);
  const panels = Math.max(1, Math.ceil((pvKw * 1000) / PANEL_W));
  return { connected, daily, night, peak, inverterKw, voltage, batteryKwh, pvKw, panels };
}

/** Picks products from the live catalogue that cover the system size. */
export function matchSystem(products: CalcProduct[], r: SystemSize) {
  const inverters = products
    .filter((p) => p.category === "inverters" && p.powerKw != null && p.powerKw >= r.inverterKw && (r.voltage === "24V" ? true : p.voltage.startsWith("48")))
    .sort((a, b) => a.powerKw! - b.powerKw!);
  const inverter = inverters.find((p) => p.type === "Hybrid") ?? inverters[0];
  const battVoltage = r.voltage === "24V" ? "25.6" : "51.2";
  const batts = products
    .filter((p) => p.category === "lithium-batteries" && p.capacityKwh && p.voltage.startsWith(battVoltage))
    .sort((a, b) => a.capacityKwh! - b.capacityKwh!);
  let battery: SystemLine | undefined;
  if (r.batteryKwh > 0 && batts.length) {
    // Choose the option with the least wasted capacity, preferring fewer units.
    battery = batts
      .map((p) => ({ p, qty: Math.max(1, Math.ceil(r.batteryKwh / p.capacityKwh!)) }))
      .sort((a, b) => a.qty * a.p.capacityKwh! - b.qty * b.p.capacityKwh! || a.qty - b.qty)[0];
  }
  const panel = products.filter((p) => p.category === "solar-panels" && p.powerKw).sort((a, b) => b.powerKw! - a.powerKw!)[0] ?? undefined;
  const panelQty = panel ? Math.max(1, Math.ceil((r.pvKw * 1000) / (panel.powerKw! * 1000))) : 0;
  const lines = [inverter && { p: inverter, qty: 1 }, battery, panel && { p: panel, qty: panelQty }].filter(Boolean) as SystemLine[];
  const allPriced = lines.length > 0 && lines.every((l) => l.p.purchasable && l.p.priceKobo != null);
  const total = lines.reduce((s, l) => s + (l.p.priceKobo ?? 0) * l.qty, 0);
  return { lines, allPriced, total };
}
