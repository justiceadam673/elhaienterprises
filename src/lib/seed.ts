import type { Db } from "./db";
import { POSTS } from "./seed-posts";

type Spec = [string, string];

interface SeedProduct {
  slug: string;
  name: string;
  category: string;
  summary: string;
  description: string;
  price?: number; // naira
  compare?: number;
  showPrice?: boolean;
  stock?: "in_stock" | "low_stock" | "out_of_stock" | "preorder";
  powerKw?: number;
  capacityKwh?: number;
  voltage?: string;
  phase?: string;
  type: string;
  applications: string[];
  highlights: string[];
  specs: Spec[];
  warranty: string;
  featured?: boolean;
}

const CATEGORIES = [
  {
    slug: "inverters",
    name: "Solar inverters",
    short: "Inverters",
    description: "Hybrid and off-grid inverters that combine solar, battery and grid or generator power.",
    seo: "Hybrid and off-grid solar inverters for Nigerian homes, shops, offices and commercial sites. Compare capacity, battery voltage and features, then order or request a quote.",
  },
  {
    slug: "lithium-batteries",
    name: "Lithium batteries",
    short: "Batteries",
    description: "LiFePO4 lithium batteries with built-in BMS for long cycle life and deep daily use.",
    seo: "LiFePO4 lithium solar batteries in Nigeria, from 2.56kWh to 14.336kWh and stackable commercial storage. Compare capacity, voltage and cycle life.",
  },
  {
    slug: "solar-panels",
    name: "Solar panels",
    short: "Panels",
    description: "High-efficiency monocrystalline panels for rooftops, ground mounts and commercial arrays.",
    seo: "Monocrystalline and bifacial solar panels for Nigerian rooftops and commercial arrays. Check wattage, efficiency and warranty and order in single units or pallets.",
  },
  {
    slug: "energy-storage-systems",
    name: "Energy-storage systems",
    short: "Complete systems",
    description: "Matched inverter, battery and solar bundles, from home backup to commercial cabinets.",
    seo: "Complete solar energy-storage systems for Nigerian homes and businesses: matched inverter, lithium battery and panel bundles, plus commercial and industrial cabinets.",
  },
  {
    slug: "accessories",
    name: "Accessories & protection",
    short: "Accessories",
    description: "Protection, cabling and monitoring components for safe, code-ready installations.",
    seo: "Solar installation accessories in Nigeria: DC and AC protection, isolators, cables, connectors and monitoring for safe installations.",
  },
];

const PRODUCTS: SeedProduct[] = [
  {
    slug: "hybrid-inverter-3-6kw-24v",
    name: "3.6kW Hybrid Inverter · 24V",
    category: "inverters",
    summary: "Compact hybrid inverter for apartments, small homes and shops running lights, fans, TV and a fridge.",
    description:
      "A compact single-phase hybrid inverter that blends solar, battery and grid power automatically. It suits small homes and shops that want quiet backup for essentials without a generator.\n\n## Good for\n- Lighting, fans, TV, decoder and Wi-Fi\n- A fridge or small chest freezer\n- Laptops, POS terminals and phone charging\n\n## Pair it with\nA 24V lithium battery (2.56kWh or larger) and 2 to 4 panels of 450–550W.",
    price: 485000,
    compare: 520000,
    powerKw: 3.6,
    voltage: "24V",
    phase: "Single-phase",
    type: "Hybrid",
    applications: ["residential", "commercial"],
    highlights: ["Built-in MPPT solar charger", "Works with or without grid", "Lithium battery communication", "Wi-Fi monitoring ready"],
    specs: [
      ["Rated output power", "3,600 W"],
      ["Battery voltage", "24 V DC"],
      ["Max PV input power", "4,000 W"],
      ["MPPT range", "60–450 V DC"],
      ["Output", "230 V AC, 50 Hz pure sine wave"],
      ["Transfer time", "≤10 ms"],
      ["Battery types", "Lithium (LiFePO4) and lead-acid"],
      ["Protection", "IP20, indoor installation"],
    ],
    warranty: "2-year standard warranty (confirm with sales)",
  },
  {
    slug: "hybrid-inverter-5kw-48v",
    name: "5kW Hybrid Inverter · 48V",
    category: "inverters",
    summary: "The most popular home-backup inverter: runs a full household including a 1HP air conditioner.",
    description:
      "A 48V single-phase hybrid inverter sized for a typical Nigerian family home. It prioritises solar during the day, charges the battery, and takes over seamlessly during outages.\n\n## Good for\n- A full home load including one 1HP inverter AC\n- Pumping machines and washing machines (staggered)\n- Small offices and clinics\n\n## Pair it with\nA 48V lithium battery of 5.12kWh to 10.24kWh and 6 to 8 panels of 550W.",
    price: 865000,
    compare: 920000,
    powerKw: 5,
    voltage: "48V",
    phase: "Single-phase",
    type: "Hybrid",
    applications: ["residential", "commercial"],
    highlights: ["Dual MPPT trackers", "Generator input support", "Parallel capable", "App monitoring"],
    specs: [
      ["Rated output power", "5,000 W"],
      ["Battery voltage", "48 V DC"],
      ["Max PV input power", "6,500 W"],
      ["MPPT trackers", "2"],
      ["MPPT range", "120–500 V DC"],
      ["Output", "230 V AC, 50 Hz pure sine wave"],
      ["Transfer time", "≤10 ms (UPS mode)"],
      ["Parallel operation", "Up to 6 units"],
    ],
    warranty: "2-year standard warranty (confirm with sales)",
    featured: true,
  },
  {
    slug: "hybrid-inverter-6kw-48v",
    name: "6kW Hybrid Inverter · 48V",
    category: "inverters",
    summary: "Extra headroom for larger homes, offices and small businesses with heavier motor loads.",
    description:
      "More continuous power and stronger surge handling for homes and businesses that run pumps, multiple ACs (staggered) or workshop tools.\n\n## Good for\n- Larger homes with two 1HP ACs\n- Offices with printers, servers and ACs\n- Small cold rooms and shops",
    price: 1050000,
    powerKw: 6,
    voltage: "48V",
    phase: "Single-phase",
    type: "Hybrid",
    applications: ["residential", "commercial"],
    highlights: ["Dual MPPT trackers", "Smart load port", "Generator input support", "Parallel capable"],
    specs: [
      ["Rated output power", "6,000 W"],
      ["Battery voltage", "48 V DC"],
      ["Max PV input power", "7,800 W"],
      ["MPPT trackers", "2"],
      ["Output", "230 V AC, 50 Hz pure sine wave"],
      ["Parallel operation", "Up to 6 units"],
    ],
    warranty: "2-year standard warranty (confirm with sales)",
    stock: "low_stock",
  },
  {
    slug: "hybrid-inverter-10kw-48v",
    name: "10kW Hybrid Inverter · 48V",
    category: "inverters",
    summary: "High-capacity single-phase hybrid for large homes, filling stations, schools and hotels.",
    description:
      "A heavy-duty single-phase hybrid for sites that need serious daytime solar and long battery backup.\n\n## Good for\n- Large residences and duplexes\n- Schools, hotels, churches and mosques\n- Filling stations and supermarkets",
    price: 1780000,
    powerKw: 10,
    voltage: "48V",
    phase: "Single-phase",
    type: "Hybrid",
    applications: ["residential", "commercial"],
    highlights: ["Up to 13kW PV input", "Dual MPPT trackers", "Generator auto-start", "Parallel capable"],
    specs: [
      ["Rated output power", "10,000 W"],
      ["Battery voltage", "48 V DC"],
      ["Max PV input power", "13,000 W"],
      ["MPPT trackers", "2"],
      ["Output", "230 V AC, 50 Hz pure sine wave"],
      ["Parallel operation", "Up to 6 units"],
    ],
    warranty: "2-year standard warranty (confirm with sales)",
    featured: true,
  },
  {
    slug: "three-phase-hybrid-inverter-12kw",
    name: "12kW Three-Phase Hybrid Inverter",
    category: "inverters",
    summary: "Three-phase hybrid for commercial buildings, factories and estates with balanced loads.",
    description:
      "A three-phase hybrid inverter for commercial and light-industrial sites. It supports three-phase motors and balanced distribution boards.\n\n## Good for\n- Office buildings and estates\n- Light manufacturing and workshops\n- Water treatment and pumping",
    showPrice: false,
    powerKw: 12,
    voltage: "48V",
    phase: "Three-phase",
    type: "Hybrid",
    applications: ["commercial", "mini-grid"],
    highlights: ["400V three-phase output", "Unbalanced load support", "Generator input", "Parallel capable"],
    specs: [
      ["Rated output power", "12,000 W"],
      ["Output", "400 V AC three-phase, 50 Hz"],
      ["Battery voltage", "48 V DC"],
      ["Max PV input power", "15,600 W"],
      ["MPPT trackers", "2"],
    ],
    warranty: "Confirm with sales",
    stock: "preorder",
  },
  {
    slug: "off-grid-inverter-5kw-48v",
    name: "5kW Off-Grid Inverter · 48V",
    category: "inverters",
    summary: "Solar-first off-grid inverter for sites with no grid connection, or where the grid is unreliable.",
    description:
      "Designed to run without a grid connection. A cost-effective choice for remote sites, farms and homes where the grid is rarely available.",
    price: 640000,
    powerKw: 5,
    voltage: "48V",
    phase: "Single-phase",
    type: "Off-grid",
    applications: ["residential", "mini-grid"],
    highlights: ["Runs without battery (PV direct)", "Built-in MPPT", "Generator input", "Lithium compatible"],
    specs: [
      ["Rated output power", "5,000 W"],
      ["Battery voltage", "48 V DC"],
      ["Max PV input power", "5,500 W"],
      ["Output", "230 V AC, 50 Hz pure sine wave"],
    ],
    warranty: "1-year standard warranty (confirm with sales)",
  },
  {
    slug: "lithium-battery-2-56kwh-25-6v",
    name: "2.56kWh LiFePO4 Battery · 25.6V",
    category: "lithium-batteries",
    summary: "Entry-level lithium battery for 24V inverters: maintenance-free and far longer-lasting than lead-acid.",
    description:
      "A wall-mount LiFePO4 battery that replaces two 200Ah lead-acid batteries in usable energy, with a much longer life and no topping-up.",
    price: 720000,
    capacityKwh: 2.56,
    voltage: "25.6V",
    type: "LiFePO4",
    applications: ["residential"],
    highlights: ["Built-in BMS", "Wall mount", "6,000+ cycles at 80% DoD (typical)", "Parallel up to 4"],
    specs: [
      ["Nominal energy", "2.56 kWh"],
      ["Nominal voltage", "25.6 V"],
      ["Capacity", "100 Ah"],
      ["Chemistry", "LiFePO4"],
      ["Cycle life", "6,000+ cycles at 80% DoD (typical)"],
      ["Communication", "CAN / RS485"],
    ],
    warranty: "Confirm with sales",
  },
  {
    slug: "lithium-battery-5-12kwh-51-2v",
    name: "5.12kWh LiFePO4 Battery · 51.2V",
    category: "lithium-batteries",
    summary: "The standard 48V home battery: pairs with 5kW and 6kW hybrid inverters.",
    description:
      "A 100Ah, 51.2V LiFePO4 battery with built-in battery management and inverter communication. Stack several for longer backup.",
    price: 1280000,
    compare: 1350000,
    capacityKwh: 5.12,
    voltage: "51.2V",
    type: "LiFePO4",
    applications: ["residential", "commercial"],
    highlights: ["Inverter communication (CAN/RS485)", "Rack or wall mount", "Parallel up to 15", "LCD state of charge"],
    specs: [
      ["Nominal energy", "5.12 kWh"],
      ["Nominal voltage", "51.2 V"],
      ["Capacity", "100 Ah"],
      ["Chemistry", "LiFePO4"],
      ["Max continuous discharge", "100 A"],
      ["Cycle life", "6,000+ cycles at 80% DoD (typical)"],
    ],
    warranty: "Confirm with sales",
    featured: true,
  },
  {
    slug: "lithium-battery-10-24kwh-51-2v",
    name: "10.24kWh LiFePO4 Battery · 51.2V",
    category: "lithium-batteries",
    summary: "Overnight backup for a full home in a single cabinet.",
    description:
      "A 200Ah, 51.2V lithium battery that keeps a typical home running through the night on a single unit.",
    price: 2350000,
    capacityKwh: 10.24,
    voltage: "51.2V",
    type: "LiFePO4",
    applications: ["residential", "commercial"],
    highlights: ["200Ah single cabinet", "Inverter communication", "Floor-standing with wheels", "Parallel capable"],
    specs: [
      ["Nominal energy", "10.24 kWh"],
      ["Nominal voltage", "51.2 V"],
      ["Capacity", "200 Ah"],
      ["Chemistry", "LiFePO4"],
      ["Max continuous discharge", "150 A"],
      ["Cycle life", "6,000+ cycles at 80% DoD (typical)"],
    ],
    warranty: "Confirm with sales",
    featured: true,
  },
  {
    slug: "lithium-battery-14-336kwh-51-2v",
    name: "14.336kWh LiFePO4 Battery · 51.2V",
    category: "lithium-batteries",
    summary: "280Ah high-capacity storage for large homes, offices and small commercial sites.",
    description:
      "A 280Ah, 51.2V lithium battery for long autonomy. A strong match for 8kW to 10kW hybrid inverters.",
    price: 3150000,
    capacityKwh: 14.336,
    voltage: "51.2V",
    type: "LiFePO4",
    applications: ["residential", "commercial"],
    highlights: ["280Ah cells", "Inverter communication", "Floor-standing", "Parallel capable"],
    specs: [
      ["Nominal energy", "14.336 kWh"],
      ["Nominal voltage", "51.2 V"],
      ["Capacity", "280 Ah"],
      ["Chemistry", "LiFePO4"],
      ["Cycle life", "6,000+ cycles at 80% DoD (typical)"],
    ],
    warranty: "Confirm with sales",
    stock: "low_stock",
  },
  {
    slug: "solar-panel-450w-mono",
    name: "450W Monocrystalline Solar Panel",
    category: "solar-panels",
    summary: "Everyday mono PERC panel that fits most residential rooftops.",
    description: "A half-cut monocrystalline panel with a good balance of size, weight and output for rooftop installs.",
    price: 128000,
    powerKw: 0.45,
    type: "Monocrystalline",
    applications: ["residential", "commercial"],
    highlights: ["Half-cut cells", "Anti-reflective glass", "IP68 junction box"],
    specs: [
      ["Maximum power (Pmax)", "450 W"],
      ["Cell type", "Mono PERC, half-cut"],
      ["Module efficiency", "≈20.7%"],
      ["Dimensions", "≈1903 × 1134 × 30 mm"],
    ],
    warranty: "Product and performance warranty: confirm with sales",
  },
  {
    slug: "solar-panel-550w-mono",
    name: "550W Monocrystalline Solar Panel",
    category: "solar-panels",
    summary: "High-output panel that reduces the number of modules, rails and labour per kilowatt.",
    description: "A large-format half-cut mono panel for homes and commercial sites with enough roof or ground space.",
    price: 162000,
    compare: 175000,
    powerKw: 0.55,
    type: "Monocrystalline",
    applications: ["residential", "commercial", "mini-grid"],
    highlights: ["Half-cut cells", "Higher output per module", "Pallet pricing available"],
    specs: [
      ["Maximum power (Pmax)", "550 W"],
      ["Cell type", "Mono PERC, half-cut"],
      ["Module efficiency", "≈21.3%"],
      ["Dimensions", "≈2279 × 1134 × 35 mm"],
    ],
    warranty: "Product and performance warranty: confirm with sales",
    featured: true,
  },
  {
    slug: "home-backup-kit-5kw-10kwh",
    name: "Home Backup Kit · 5kW + 10.24kWh",
    category: "energy-storage-systems",
    summary: "A matched kit: 5kW hybrid inverter, 10.24kWh lithium battery and 8 × 550W panels.",
    description:
      "Everything a typical family home needs to stop relying on a generator, in one matched package. Installation by an authorised installer can be arranged in your area.\n\n## What's in the kit\n- 1 × 5kW Hybrid Inverter · 48V\n- 1 × 10.24kWh LiFePO4 Battery · 51.2V\n- 8 × 550W Monocrystalline Solar Panels\n- DC/AC protection kit\n\nMounting structure, cables and installation are quoted for your site.",
    price: 4350000,
    compare: 4590000,
    powerKw: 5,
    capacityKwh: 10.24,
    voltage: "48V",
    phase: "Single-phase",
    type: "Kit",
    applications: ["residential"],
    highlights: ["Matched and tested components", "Save vs. buying separately", "Installer referral"],
    specs: [
      ["Inverter", "5kW hybrid, 48V"],
      ["Battery", "10.24 kWh LiFePO4"],
      ["Solar array", "4.4 kWp (8 × 550W)"],
      ["Typical daily solar yield", "≈17–20 kWh (location dependent)"],
    ],
    warranty: "Per component (confirm with sales)",
    featured: true,
  },
  {
    slug: "commercial-ess-cabinet-50kw-100kwh",
    name: "C&I Storage Cabinet · 50kW / 100kWh",
    category: "energy-storage-systems",
    summary: "All-in-one commercial and industrial storage cabinet for factories, hospitals and estates.",
    description:
      "An outdoor-rated, all-in-one cabinet with PCS, battery, fire suppression and energy management. Sized and quoted per site after a load assessment.",
    showPrice: false,
    powerKw: 50,
    capacityKwh: 100,
    phase: "Three-phase",
    type: "C&I cabinet",
    applications: ["commercial", "mini-grid"],
    highlights: ["Integrated PCS + BMS + EMS", "Outdoor rated", "Fire suppression", "Peak shaving & diesel reduction"],
    specs: [
      ["Rated power", "50 kW"],
      ["Energy capacity", "≈100 kWh"],
      ["Chemistry", "LiFePO4"],
      ["Grid", "400 V three-phase"],
    ],
    warranty: "Project-specific",
    stock: "preorder",
  },
  {
    slug: "dc-ac-protection-kit",
    name: "DC/AC Protection Kit",
    category: "accessories",
    summary: "Breakers, surge protection and isolators for a safe single-inverter installation.",
    description: "A pre-selected set of protection devices for one residential inverter installation.",
    price: 95000,
    type: "Protection",
    applications: ["residential", "commercial"],
    highlights: ["DC breaker and isolator", "Surge protection device", "AC changeover breaker"],
    specs: [
      ["Contents", "DC breaker, DC SPD, AC MCB, AC SPD, enclosure"],
      ["Suitable for", "Up to 6kW single-phase systems"],
    ],
    warranty: "1 year",
  },
];

export const DEFAULT_SETTINGS: Record<string, string> = {
  brand_name: "Elhai Enterprise",
  legal_name: "Elhai Enterprise",
  tagline: "Solar inverters, lithium batteries and complete energy-storage systems for Nigeria.",
  phone: "",
  whatsapp: "",
  email: "",
  sales_email: "",
  address: "",
  city: "",
  state: "",
  opening_hours: "Mon–Sat, 8:00am–6:00pm",
  announcement: "Smarter solar solutions, made for Nigeria",
  bank_name: "",
  bank_account_name: "",
  bank_account_number: "",
  stock_hold_days: "3",
  delivery_note:
    "Delivery cost depends on your location and order size. Our team confirms it with you before dispatch.",
  facebook: "",
  instagram: "",
  linkedin: "",
  youtube: "",
  x: "",
  tiktok: "",
};

export async function seedDatabase(db: Db) {
  const insertCategory = db.prepare(
    "INSERT INTO categories (slug, name, short_name, description, seo_intro, sort) VALUES (?, ?, ?, ?, ?, ?)",
  );
  const categoryIds = new Map<string, number>();
  for (const [i, c] of CATEGORIES.entries()) {
    const r = await insertCategory.run(c.slug, c.name, c.short, c.description, c.seo, i);
    categoryIds.set(c.slug, r.lastInsertRowid);
  }

  const insertProduct = db.prepare(`INSERT INTO products
    (slug, name, category_id, summary, description, price_kobo, compare_price_kobo, show_price, stock_status,
     power_kw, capacity_kwh, voltage, phase, product_type, applications, highlights, specs, warranty, featured, is_sample, sort)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`);
  for (const [i, p] of PRODUCTS.entries()) {
    const show = p.showPrice !== false && p.price != null;
    await insertProduct.run(
      p.slug,
      p.name,
      categoryIds.get(p.category)!,
      p.summary,
      p.description,
      p.price != null ? p.price * 100 : null,
      p.compare != null ? p.compare * 100 : null,
      show ? 1 : 0,
      p.stock ?? "in_stock",
      p.powerKw ?? null,
      p.capacityKwh ?? null,
      p.voltage ?? "",
      p.phase ?? "",
      p.type,
      p.applications.join(","),
      JSON.stringify(p.highlights),
      JSON.stringify(p.specs),
      p.warranty,
      p.featured ? 1 : 0,
      i,
    );
  }

  const insertPost = db.prepare(
    "INSERT INTO posts (slug, title, excerpt, body, category, published_at) VALUES (?, ?, ?, ?, ?, ?)",
  );
  for (const post of POSTS) await insertPost.run(post.slug, post.title, post.excerpt, post.body, post.category, post.date + "+00");

  const insertSetting = db.prepare("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT (key) DO NOTHING");
  for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) await insertSetting.run(k, v);
}
