import "server-only";
import { connection } from "next/server";
import { db } from "./db";
import { currentBrand } from "./brand";
import { DEFAULT_SETTINGS } from "./seed";
import type { CalcProduct } from "./sizing";

/* ------------------------------------------------------------------ types */

export type StockStatus = "in_stock" | "low_stock" | "out_of_stock" | "preorder";

export interface Category {
  id: number;
  slug: string;
  name: string;
  shortName: string;
  description: string;
  seoIntro: string;
  productCount?: number;
  minPowerKw: number | null;
  maxPowerKw: number | null;
  minCapacityKwh: number | null;
  maxCapacityKwh: number | null;
  fromKobo: number | null;
}

export interface Product {
  id: number;
  slug: string;
  name: string;
  brand: string;
  model: string;
  sku: string;
  categoryId: number;
  categorySlug: string;
  categoryName: string;
  summary: string;
  description: string;
  priceKobo: number | null;
  comparePriceKobo: number | null;
  showPrice: boolean;
  stockStatus: StockStatus;
  stockQty: number | null;
  powerKw: number | null;
  capacityKwh: number | null;
  voltage: string;
  phase: string;
  productType: string;
  applications: string[];
  highlights: string[];
  specs: [string, string][];
  images: string[];
  datasheetUrl: string;
  warranty: string;
  featured: boolean;
  published: boolean;
  isSample: boolean;
  sort: number;
  updatedAt: string;
}

export interface Post {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  category: string;
  coverImage: string;
  author: string;
  published: boolean;
  publishedAt: string;
  updatedAt: string;
}

export interface Project {
  id: number;
  slug: string;
  title: string;
  location: string;
  segment: string;
  systemSummary: string;
  body: string;
  coverImage: string;
  gallery: string[];
  completedOn: string;
  published: boolean;
}

export interface Download {
  id: number;
  title: string;
  category: string;
  productId: number | null;
  productName?: string;
  url: string;
  sizeBytes: number | null;
  published: boolean;
}

export interface Dealer {
  id: number;
  name: string;
  dealerType: string;
  state: string;
  city: string;
  address: string;
  phone: string;
  published: boolean;
}

type Row = Record<string, unknown>;
const json = <T>(v: unknown, fallback: T): T => {
  try {
    return v ? (JSON.parse(String(v)) as T) : fallback;
  } catch {
    return fallback;
  }
};

const nullable = (v: unknown) => (v == null ? null : Number(v));

/* ---------------------------------------------------------------- mappers */

function toProduct(r: Row): Product {
  return {
    id: Number(r.id),
    slug: String(r.slug),
    name: String(r.name),
    brand: String(r.brand ?? ""),
    model: String(r.model ?? ""),
    sku: String(r.sku ?? ""),
    categoryId: Number(r.category_id),
    categorySlug: String(r.category_slug ?? ""),
    categoryName: String(r.category_name ?? ""),
    summary: String(r.summary ?? ""),
    description: String(r.description ?? ""),
    priceKobo: r.price_kobo == null ? null : Number(r.price_kobo),
    comparePriceKobo: r.compare_price_kobo == null ? null : Number(r.compare_price_kobo),
    showPrice: Boolean(r.show_price) && r.price_kobo != null,
    stockStatus: String(r.stock_status) as StockStatus,
    stockQty: r.stock_qty == null ? null : Number(r.stock_qty),
    powerKw: r.power_kw == null ? null : Number(r.power_kw),
    capacityKwh: r.capacity_kwh == null ? null : Number(r.capacity_kwh),
    voltage: String(r.voltage ?? ""),
    phase: String(r.phase ?? ""),
    productType: String(r.product_type ?? ""),
    applications: String(r.applications ?? "").split(",").filter(Boolean),
    highlights: json<string[]>(r.highlights, []),
    specs: json<[string, string][]>(r.specs, []),
    images: json<string[]>(r.images, []),
    datasheetUrl: String(r.datasheet_url ?? ""),
    warranty: String(r.warranty ?? ""),
    featured: Boolean(r.featured),
    published: Boolean(r.published),
    isSample: Boolean(r.is_sample),
    sort: Number(r.sort ?? 0),
    updatedAt: String(r.updated_at ?? ""),
  };
}

function toPost(r: Row): Post {
  return {
    id: Number(r.id),
    slug: String(r.slug),
    title: String(r.title),
    excerpt: String(r.excerpt),
    body: String(r.body),
    category: String(r.category),
    coverImage: String(r.cover_image ?? ""),
    author: currentBrand(String(r.author)),
    published: Boolean(r.published),
    publishedAt: String(r.published_at),
    updatedAt: String(r.updated_at),
  };
}

function toProject(r: Row): Project {
  return {
    id: Number(r.id),
    slug: String(r.slug),
    title: String(r.title),
    location: String(r.location),
    segment: String(r.segment),
    systemSummary: String(r.system_summary),
    body: String(r.body),
    coverImage: String(r.cover_image ?? ""),
    gallery: json<string[]>(r.gallery, []),
    completedOn: String(r.completed_on ?? ""),
    published: Boolean(r.published),
  };
}

/* --------------------------------------------------------------- settings */

export type Settings = typeof DEFAULT_SETTINGS;

export async function getSettings(): Promise<Settings> {
  await connection();
  const rows = await db().prepare("SELECT key, value FROM settings WHERE left(key, 1) <> '_'").all() as Row[];
  const out = { ...DEFAULT_SETTINGS };
  for (const r of rows) out[String(r.key)] = String(r.value);
  out.brand_name = currentBrand(out.brand_name);
  return out;
}

/* ------------------------------------------------------------- categories */

export async function getCategories(): Promise<Category[]> {
  await connection();
  const rows = await db()
    .prepare(
      `SELECT c.*, COUNT(p.id) AS product_count,
         MIN(p.power_kw) AS min_kw, MAX(p.power_kw) AS max_kw, MIN(p.capacity_kwh) AS min_kwh, MAX(p.capacity_kwh) AS max_kwh,
         MIN(p.price_kobo) FILTER (WHERE p.show_price = 1) AS from_kobo
       FROM categories c LEFT JOIN products p ON p.category_id = c.id AND p.published = 1
       GROUP BY c.id ORDER BY c.sort, c.name`,
    )
    .all() as Row[];
  return rows.map((r) => ({
    id: Number(r.id),
    slug: String(r.slug),
    name: String(r.name),
    shortName: String(r.short_name),
    description: String(r.description),
    seoIntro: String(r.seo_intro),
    productCount: Number(r.product_count),
    minPowerKw: nullable(r.min_kw),
    maxPowerKw: nullable(r.max_kw),
    minCapacityKwh: nullable(r.min_kwh),
    maxCapacityKwh: nullable(r.max_kwh),
    fromKobo: nullable(r.from_kobo),
  }));
}

/* --------------------------------------------------------------- products */

const PRODUCT_SELECT = `SELECT p.*, c.slug AS category_slug, c.name AS category_name
  FROM products p JOIN categories c ON c.id = p.category_id`;

export interface ProductFilters {
  category?: string;
  q?: string;
  application?: string;
  type?: string;
  voltage?: string;
  minPower?: number;
  maxPower?: number;
  minCapacity?: number;
  maxCapacity?: number;
  inStock?: boolean;
  sort?: "featured" | "price-asc" | "price-desc" | "power" | "capacity" | "newest";
  includeUnpublished?: boolean;
}

export async function getProducts(f: ProductFilters = {}): Promise<Product[]> {
  await connection();
  const where: string[] = [];
  const args: (string | number)[] = [];
  if (!f.includeUnpublished) where.push("p.published = 1");
  if (f.category) {
    where.push("c.slug = ?");
    args.push(f.category);
  }
  if (f.q) {
    const terms = f.q.toLowerCase().split(/\s+/).filter(Boolean).slice(0, 6);
    for (const t of terms) {
      where.push(
        "(lower(p.name) LIKE ? OR lower(p.summary) LIKE ? OR lower(p.brand) LIKE ? OR lower(p.model) LIKE ? OR lower(p.product_type) LIKE ? OR lower(c.name) LIKE ? OR lower(p.voltage) LIKE ?)",
      );
      const like = `%${t}%`;
      args.push(like, like, like, like, like, like, like);
    }
  }
  if (f.application) {
    where.push("(',' || p.applications || ',') LIKE ?");
    args.push(`%,${f.application},%`);
  }
  if (f.type) {
    where.push("p.product_type = ?");
    args.push(f.type);
  }
  if (f.voltage) {
    where.push("p.voltage = ?");
    args.push(f.voltage);
  }
  if (f.minPower != null) {
    where.push("p.power_kw >= ?");
    args.push(f.minPower);
  }
  if (f.maxPower != null) {
    where.push("p.power_kw <= ?");
    args.push(f.maxPower);
  }
  if (f.minCapacity != null) {
    where.push("p.capacity_kwh >= ?");
    args.push(f.minCapacity);
  }
  if (f.maxCapacity != null) {
    where.push("p.capacity_kwh <= ?");
    args.push(f.maxCapacity);
  }
  if (f.inStock) where.push("p.stock_status IN ('in_stock','low_stock')");

  const order = {
    featured: "p.featured DESC, c.sort, p.sort, p.name",
    "price-asc": "p.show_price DESC, p.price_kobo IS NULL, p.price_kobo ASC",
    "price-desc": "p.show_price DESC, p.price_kobo DESC",
    power: "p.power_kw IS NULL, p.power_kw DESC",
    capacity: "p.capacity_kwh IS NULL, p.capacity_kwh DESC",
    newest: "p.created_at DESC, p.id DESC",
  }[f.sort ?? "featured"];

  const sql = `${PRODUCT_SELECT} ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY ${order}`;
  return (await db().prepare(sql).all(...args) as Row[]).map(toProduct);
}

/** The products a system can be built from, with only the fields the sizing tools need. */
export function toCalcProducts(products: Product[]): CalcProduct[] {
  return products
    .filter((p) => ["inverters", "lithium-batteries", "solar-panels"].includes(p.categorySlug))
    .map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      category: p.categorySlug,
      powerKw: p.powerKw,
      capacityKwh: p.capacityKwh,
      voltage: p.voltage,
      type: p.productType,
      priceKobo: p.showPrice ? p.priceKobo : null,
      purchasable: p.showPrice && p.priceKobo != null && p.stockStatus !== "out_of_stock",
    }));
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  await connection();
  const r = await db().prepare(`${PRODUCT_SELECT} WHERE p.slug = ? AND p.published = 1`).get(slug) as Row | undefined;
  return r ? toProduct(r) : null;
}

export async function getProductById(id: number): Promise<Product | null> {
  await connection();
  const r = await db().prepare(`${PRODUCT_SELECT} WHERE p.id = ?`).get(id) as Row | undefined;
  return r ? toProduct(r) : null;
}

export async function getProductsByIds(ids: number[]): Promise<Product[]> {
  await connection();
  if (!ids.length) return [];
  const marks = ids.map(() => "?").join(",");
  return (await db().prepare(`${PRODUCT_SELECT} WHERE p.id IN (${marks}) AND p.published = 1`).all(...ids) as Row[]).map(
    toProduct,
  );
}

export async function getRelatedProducts(p: Product, limit = 4): Promise<Product[]> {
  await connection();
  // Complementary items first (an inverter suggests batteries and panels), then alternatives in the same category.
  const other = await db()
    .prepare(
      `${PRODUCT_SELECT} WHERE p.published = 1 AND p.category_id != ? AND c.slug != 'accessories'
       ORDER BY p.featured DESC, p.sort LIMIT ?`,
    )
    .all(p.categoryId, limit) as Row[];
  const complementary = other.map(toProduct);
  const picks: Product[] = [];
  const seenCat = new Set<number>();
  for (const x of complementary) if (!seenCat.has(x.categoryId) && picks.length < 2) { picks.push(x); seenCat.add(x.categoryId); }
  const same = (await db()
    .prepare(`${PRODUCT_SELECT} WHERE p.published = 1 AND p.id != ? AND p.category_id = ? ORDER BY p.featured DESC, p.sort LIMIT ?`)
    .all(p.id, p.categoryId, limit) as Row[]).map(toProduct);
  for (const x of [...same, ...complementary]) if (picks.length < limit && !picks.some((y) => y.id === x.id)) picks.push(x);
  return picks;
}

export async function getFilterFacets(category?: string) {
  await connection();
  const args = category ? [category] : [];
  const cond = category ? "AND c.slug = ?" : "";
  const types = await db()
    .prepare(
      `SELECT DISTINCT p.product_type v FROM products p JOIN categories c ON c.id=p.category_id
       WHERE p.published=1 AND p.product_type != '' ${cond} ORDER BY v`,
    )
    .all(...args) as Row[];
  const voltages = await db()
    .prepare(
      `SELECT DISTINCT p.voltage v FROM products p JOIN categories c ON c.id=p.category_id
       WHERE p.published=1 AND p.voltage != '' ${cond} ORDER BY v`,
    )
    .all(...args) as Row[];
  return { types: types.map((r) => String(r.v)), voltages: voltages.map((r) => String(r.v)) };
}

/* ------------------------------------------------------------------ posts */

export async function getPosts(opts: { limit?: number; includeUnpublished?: boolean; category?: string } = {}) {
  await connection();
  const where = [];
  const args: (string | number)[] = [];
  if (!opts.includeUnpublished) where.push("published = 1 AND published_at <= now()");
  if (opts.category) {
    where.push("category = ?");
    args.push(opts.category);
  }
  const sql = `SELECT * FROM posts ${where.length ? "WHERE " + where.join(" AND ") : ""}
    ORDER BY published_at DESC ${opts.limit ? "LIMIT " + Number(opts.limit) : ""}`;
  return (await db().prepare(sql).all(...args) as Row[]).map(toPost);
}

export async function getPostBySlug(slug: string) {
  await connection();
  const r = await db()
    .prepare("SELECT * FROM posts WHERE slug = ? AND published = 1 AND published_at <= now()")
    .get(slug) as Row | undefined;
  return r ? toPost(r) : null;
}

/* --------------------------------------------------------------- projects */

export async function getProjects(opts: { includeUnpublished?: boolean; limit?: number } = {}) {
  await connection();
  const sql = `SELECT * FROM projects ${opts.includeUnpublished ? "" : "WHERE published = 1"}
    ORDER BY completed_on DESC, id DESC ${opts.limit ? "LIMIT " + Number(opts.limit) : ""}`;
  return (await db().prepare(sql).all() as Row[]).map(toProject);
}

export async function getProjectBySlug(slug: string) {
  await connection();
  const r = await db().prepare("SELECT * FROM projects WHERE slug = ? AND published = 1").get(slug) as Row | undefined;
  return r ? toProject(r) : null;
}

/* -------------------------------------------------------------- downloads */

export async function getDownloads(opts: { includeUnpublished?: boolean; productId?: number } = {}) {
  await connection();
  const where = [];
  const args: number[] = [];
  if (!opts.includeUnpublished) where.push("d.published = 1");
  if (opts.productId) {
    where.push("d.product_id = ?");
    args.push(opts.productId);
  }
  const rows = await db()
    .prepare(
      `SELECT d.*, p.name AS product_name FROM downloads d LEFT JOIN products p ON p.id = d.product_id
       ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY d.category, d.title`,
    )
    .all(...args) as Row[];
  return rows.map<Download>((r) => ({
    id: Number(r.id),
    title: String(r.title),
    category: String(r.category),
    productId: r.product_id == null ? null : Number(r.product_id),
    productName: r.product_name ? String(r.product_name) : undefined,
    url: String(r.url),
    sizeBytes: r.size_bytes == null ? null : Number(r.size_bytes),
    published: Boolean(r.published),
  }));
}

/* ---------------------------------------------------------------- dealers */

export async function getDealers(opts: { includeUnpublished?: boolean } = {}) {
  await connection();
  const rows = await db()
    .prepare(`SELECT * FROM dealers ${opts.includeUnpublished ? "" : "WHERE published = 1"} ORDER BY state, city, name`)
    .all() as Row[];
  return rows.map<Dealer>((r) => ({
    id: Number(r.id),
    name: String(r.name),
    dealerType: String(r.dealer_type),
    state: String(r.state),
    city: String(r.city),
    address: String(r.address),
    phone: String(r.phone),
    published: Boolean(r.published),
  }));
}
