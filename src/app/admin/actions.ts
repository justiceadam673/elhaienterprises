"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  clearSession,
  ensureEnvAdmin,
  hashPassword,
  logActivity,
  newTotpSecret,
  passwordProblem,
  requireUser,
  setSession,
  setupOpen,
  userCount,
  verifyPassword,
  verifyTotp,
} from "@/lib/auth";
import { ENQUIRY_STATUSES, getOrder, OrderError, recordPayment, updateOrderDetails } from "@/lib/commerce";
import { db } from "@/lib/db";
import { slugify } from "@/lib/format";
import { clientIp, rateLimit } from "@/lib/ratelimit";
import { DEFAULT_SETTINGS } from "@/lib/seed";
import { DEFAULT_CONTENT, getSiteContent, solutionsFrom, textToFaqs, textToPairs, type SiteContent } from "@/lib/site-content";
import { deleteUpload, saveUpload } from "@/lib/uploads";

type Row = Record<string, unknown>;
/** Returned to SafeForm: an error is shown above the save button and everything typed stays in place. */
export type FormState = { error: string } | null;
const str = (fd: FormData, k: string, max = 5000) => String(fd.get(k) ?? "").trim().slice(0, max);
const num = (fd: FormData, k: string): number | null => {
  const v = str(fd, k).replace(/[,₦\s]/g, "");
  if (!v) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};
const bool = (fd: FormData, k: string) => (fd.get(k) === "on" || fd.get(k) === "1" ? 1 : 0);
const lines = (s: string) =>
  s
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

async function uniqueSlug(table: "products" | "posts" | "projects", wanted: string, exceptId?: number) {
  const base = slugify(wanted) || "item";
  let slug = base;
  for (let i = 2; ; i++) {
    const hit = await db().prepare(`SELECT id FROM ${table} WHERE slug = ? AND id != ?`).get(slug, exceptId ?? -1);
    if (!hit) return slug;
    slug = `${base}-${i}`;
  }
}

function refreshSite() {
  revalidatePath("/", "layout");
}

/* ================================================================== auth */

export async function loginAction(_prev: { error?: string; needCode?: boolean } | null, fd: FormData) {
  await ensureEnvAdmin();
  const ip = clientIp(await headers());
  const email = str(fd, "email", 160).toLowerCase();
  const window = 15 * 60_000;
  // The limit per email across all connections is higher, so a stranger can't easily lock the owner out.
  const allowed =
    (await rateLimit(`login:${ip}`, 10, window)) &&
    (await rateLimit(`login:${email}:${ip}`, 6, window)) &&
    (await rateLimit(`login:${email}`, 40, window));
  if (!allowed) {
    return { error: "Too many sign-in attempts. Please wait 15 minutes." };
  }
  const user = await db().prepare("SELECT * FROM users WHERE email = ? AND active = 1").get(email) as Row | undefined;
  const password = String(fd.get("password") ?? "");
  if (!user || !verifyPassword(password, String(user.password_hash))) {
    await logActivity(null, "login.failed", email);
    return { error: "Incorrect email or password." };
  }
  if (user.totp_secret) {
    const code = str(fd, "code", 10);
    if (!code) return { needCode: true };
    if (!verifyTotp(String(user.totp_secret), code)) return { needCode: true, error: "That code is not valid. Try the latest one." };
  }
  await db().prepare("UPDATE users SET last_login = now() WHERE id = ?").run(Number(user.id));
  await setSession(Number(user.id), Number(user.session_version));
  await logActivity({ id: Number(user.id), email, name: String(user.name), role: "admin", totpEnabled: false }, "login", "");
  redirect("/admin");
}

export async function setupAction(_prev: { error?: string } | null, fd: FormData) {
  if ((await userCount()) > 0) redirect("/admin/login");
  if (!setupOpen()) return { error: "First-time setup is closed on the live website." };
  const name = str(fd, "name", 120);
  const email = str(fd, "email", 160).toLowerCase();
  const password = String(fd.get("password") ?? "");
  if (!name || !/^\S+@\S+\.\S+$/.test(email)) return { error: "Enter your name and a valid email." };
  const problem = passwordProblem(password);
  if (problem) return { error: problem };
  if (password !== String(fd.get("confirm") ?? "")) return { error: "Passwords do not match." };
  const r = await db().prepare("INSERT INTO users (email, name, password_hash, role) VALUES (?, ?, ?, 'admin')").run(email, name, hashPassword(password));
  await setSession(Number(r.lastInsertRowid), 1);
  redirect("/admin?welcome=1");
}

export async function logoutAction() {
  await clearSession();
  redirect("/admin/login");
}

/* ============================================================== products */

export async function saveProduct(_prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const id = num(fd, "id");
  const name = str(fd, "name", 200);
  if (!name) return { error: "Name is required" };
  const categoryId = num(fd, "category_id");
  const price = num(fd, "price");
  const compare = num(fd, "compare_price");

  const specs = lines(str(fd, "specs", 20000))
    .map((l) => {
      const i = l.indexOf(":");
      return i > 0 ? [l.slice(0, i).trim(), l.slice(i + 1).trim()] : null;
    })
    .filter(Boolean);
  const highlights = lines(str(fd, "highlights", 4000)).slice(0, 12);

  let images = fd.getAll("keep_images").map(String).filter((u) => u.startsWith("/media/") || /^https:\/\//.test(u));
  images = [...images, ...lines(str(fd, "image_urls", 4000)).filter((u) => /^https:\/\//.test(u) || u.startsWith("/media/"))];
  for (const f of fd.getAll("image_files")) {
    if (f instanceof File && f.size > 0) {
      try {
        images.push((await saveUpload(f, { area: "public", kind: "image", folder: "products" })).url);
      } catch (e) {
        return { error: (e as Error).message };
      }
    }
  }
  let datasheet = str(fd, "datasheet_url", 500);
  const ds = fd.get("datasheet_file");
  if (ds instanceof File && ds.size > 0) {
    try {
      datasheet = (await saveUpload(ds, { area: "public", kind: "document", maxBytes: 20 * 1024 * 1024, folder: "documents" })).url;
    } catch (e) {
      return { error: (e as Error).message };
    }
  }

  const stockQty = num(fd, "stock_qty");
  const values = {
    name,
    slug: await uniqueSlug("products", str(fd, "slug", 120) || name, id ?? undefined),
    brand: str(fd, "brand", 80),
    model: str(fd, "model", 80),
    sku: str(fd, "sku", 80),
    category_id: categoryId,
    summary: str(fd, "summary", 400),
    description: str(fd, "description", 20000),
    price_kobo: price != null ? Math.round(price * 100) : null,
    compare_price_kobo: compare != null ? Math.round(compare * 100) : null,
    show_price: bool(fd, "show_price"),
    stock_status: ["in_stock", "low_stock", "out_of_stock", "preorder"].includes(str(fd, "stock_status")) ? str(fd, "stock_status") : "in_stock",
    stock_qty: stockQty != null ? Math.max(0, Math.round(stockQty)) : null,
    power_kw: num(fd, "power_kw"),
    capacity_kwh: num(fd, "capacity_kwh"),
    voltage: str(fd, "voltage", 20),
    phase: str(fd, "phase", 30),
    product_type: str(fd, "product_type", 40),
    applications: fd.getAll("applications").map(String).filter((a) => ["residential", "commercial", "mini-grid"].includes(a)).join(","),
    highlights: JSON.stringify(highlights),
    specs: JSON.stringify(specs),
    images: JSON.stringify([...new Set(images)].slice(0, 12)),
    datasheet_url: datasheet,
    warranty: str(fd, "warranty", 200),
    featured: bool(fd, "featured"),
    published: bool(fd, "published"),
    is_sample: bool(fd, "is_sample"),
    sort: num(fd, "sort") ?? 0,
  };
  const keys = Object.keys(values);
  let productId = id;
  if (id) {
    // Orders can change stock while this form is open, so only save the change staff made, not the old numbers.
    const { stock_qty: qty, stock_status: stockStatus, ...rest } = values;
    const qtyWas = num(fd, "stock_qty_was");
    const sets = Object.keys(rest).map((k) => `${k} = ?`);
    const args = Object.values(rest) as (string | number | null)[];
    if (qty !== qtyWas) {
      if (qty != null && qtyWas != null) {
        sets.push("stock_qty = GREATEST(0, COALESCE(stock_qty, ?::int) + ?::int)");
        args.push(qtyWas, qty - qtyWas);
      } else {
        sets.push("stock_qty = ?");
        args.push(qty);
      }
    }
    if (stockStatus !== str(fd, "stock_status_was")) {
      sets.push("stock_status = ?");
      args.push(stockStatus);
    }
    await db()
      .prepare(`UPDATE products SET ${sets.join(", ")}, updated_at = now() WHERE id = ?`)
      .run(...args, id);
    await logActivity(user, "product.update", `${id} ${name}`);
  } else {
    const r = await db()
      .prepare(`INSERT INTO products (${keys.join(", ")}) VALUES (${keys.map(() => "?").join(", ")})`)
      .run(...(Object.values(values) as (string | number | null)[]));
    productId = Number(r.lastInsertRowid);
    await logActivity(user, "product.create", `${productId} ${name}`);
  }
  refreshSite();
  redirect(`/admin/products/${productId}?saved=${Date.now()}`);
}

export async function quickUpdateProduct(fd: FormData) {
  const user = await requireUser();
  const id = num(fd, "id");
  if (!id) return;
  const price = num(fd, "price");
  const stockStatus = str(fd, "stock_status");
  // Leave the stock status alone unless it was changed here: an order may have sold the product out since the page opened.
  const changed = ["in_stock", "low_stock", "out_of_stock", "preorder"].includes(stockStatus) && stockStatus !== str(fd, "stock_status_was");
  await db()
    .prepare("UPDATE products SET price_kobo = ?, stock_status = CASE WHEN ?::boolean THEN ? ELSE stock_status END, updated_at = now() WHERE id = ?")
    .run(price != null ? Math.round(price * 100) : null, changed, stockStatus, id);
  await logActivity(user, "product.quick-update", String(id));
  refreshSite();
  redirect("/admin/products?saved=1");
}

export async function deleteProduct(fd: FormData) {
  const user = await requireUser("admin");
  const id = num(fd, "id");
  if (!id) return;
  const inOrders = await db().prepare("SELECT 1 FROM order_items WHERE product_id = ? LIMIT 1").get(id);
  if (inOrders) {
    await db().prepare("UPDATE products SET published = 0 WHERE id = ?").run(id);
    await logActivity(user, "product.unpublish", String(id));
    refreshSite();
    redirect(`/admin/products?error=${encodeURIComponent("This product has orders, so it was unpublished instead of deleted.")}`);
  }
  await db().prepare("DELETE FROM products WHERE id = ?").run(id);
  await logActivity(user, "product.delete", String(id));
  refreshSite();
  redirect("/admin/products?deleted=1");
}

export async function saveCategory(fd: FormData) {
  const user = await requireUser("admin");
  const id = num(fd, "id");
  const name = str(fd, "name", 120);
  if (!name) return;
  if (id) {
    await db()
      .prepare("UPDATE categories SET name = ?, short_name = ?, description = ?, seo_intro = ?, sort = ? WHERE id = ?")
      .run(name, str(fd, "short_name", 60) || name, str(fd, "description", 400), str(fd, "seo_intro", 600), num(fd, "sort") ?? 0, id);
  } else {
    const slug = slugify(str(fd, "slug", 80) || name);
    await db()
      .prepare("INSERT INTO categories (slug, name, short_name, description, seo_intro, sort) VALUES (?, ?, ?, ?, ?, ?)")
      .run(slug, name, str(fd, "short_name", 60) || name, str(fd, "description", 400), str(fd, "seo_intro", 600), num(fd, "sort") ?? 99);
  }
  await logActivity(user, "category.save", name);
  refreshSite();
  redirect("/admin/categories?saved=1");
}

/* ================================================================ orders */

export async function updateOrder(fd: FormData) {
  const user = await requireUser();
  const id = num(fd, "id");
  if (!id) return;
  const delivery = num(fd, "delivery");
  let saved: { ref: string; status: string } | null = null;
  try {
    saved = await updateOrderDetails(id, {
      status: str(fd, "status"),
      deliveryKobo: delivery != null ? Math.max(0, Math.round(delivery * 100)) : null,
      adminNotes: str(fd, "admin_notes", 4000),
    });
  } catch (e) {
    if (!(e instanceof OrderError)) throw e;
    redirect(`/admin/orders/${id}?error=${encodeURIComponent(e.message)}`);
  }
  if (!saved) redirect("/admin/orders");
  await logActivity(user, "order.update", `${saved.ref} → ${saved.status}`);
  refreshSite();
  redirect(`/admin/orders/${id}?saved=1`);
}

export async function recordPaymentAction(fd: FormData) {
  const user = await requireUser();
  const id = num(fd, "id");
  if (!id) return;
  const amount = num(fd, "amount");
  if (amount == null || amount <= 0) redirect(`/admin/orders/${id}?error=${encodeURIComponent("Enter the amount you received.")}`);
  const order = await getOrder({ id });
  if (!order) redirect("/admin/orders");
  // form_id is new each time the page loads, so a double click records the money once.
  const formId = str(fd, "form_id", 60).replace(/[^a-z0-9-]/gi, "");
  if (!formId) return;
  await recordPayment(id, {
    reference: `manual-${id}-${formId}`,
    method: "manual",
    amountKobo: Math.round(amount * 100),
    note: str(fd, "reference", 120),
  });
  await logActivity(user, "order.payment", `${order.ref} ₦${amount}`);
  redirect(`/admin/orders/${id}?saved=1`);
}

/* ============================================================= enquiries */

export async function updateEnquiry(fd: FormData) {
  const user = await requireUser();
  const id = num(fd, "id");
  if (!id) return;
  const status = str(fd, "status");
  await db()
    .prepare("UPDATE enquiries SET status = ?, admin_notes = ? WHERE id = ?")
    .run((ENQUIRY_STATUSES as readonly string[]).includes(status) ? status : "new", str(fd, "admin_notes", 4000), id);
  await logActivity(user, "enquiry.update", `${id} → ${status}`);
  redirect(`/admin/enquiries/${id}?saved=1`);
}

export async function deleteEnquiry(fd: FormData) {
  const user = await requireUser("admin");
  const id = num(fd, "id");
  if (!id) return;
  const row = await db().prepare("SELECT attachment FROM enquiries WHERE id = ?").get(id) as Row | undefined;
  if (row?.attachment) await deleteUpload(String(row.attachment));
  await db().prepare("DELETE FROM enquiries WHERE id = ?").run(id);
  await logActivity(user, "enquiry.delete", String(id));
  redirect("/admin/enquiries?deleted=1");
}

/* ================================================================= posts */

export async function savePost(_prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const id = num(fd, "id");
  const title = str(fd, "title", 200);
  if (!title) return { error: "Title is required" };
  let cover = str(fd, "cover_image", 500);
  const file = fd.get("cover_file");
  if (file instanceof File && file.size > 0) {
    try {
      cover = (await saveUpload(file, { area: "public", kind: "image", folder: "posts" })).url;
    } catch (e) {
      return { error: (e as Error).message };
    }
  }
  const publishedAt = str(fd, "published_at", 30).replace("T", " ") || new Date().toISOString().slice(0, 19).replace("T", " ");
  const v = [
    await uniqueSlug("posts", str(fd, "slug", 120) || title, id ?? undefined),
    title,
    str(fd, "excerpt", 400),
    str(fd, "body", 60000),
    str(fd, "category", 60) || "Guides",
    cover,
    str(fd, "author", 80) || "Elhai Enterprise team",
    bool(fd, "published"),
    publishedAt.length === 16 ? publishedAt + ":00" : publishedAt,
  ];
  let postId = id;
  if (id) {
    await db()
      .prepare("UPDATE posts SET slug=?, title=?, excerpt=?, body=?, category=?, cover_image=?, author=?, published=?, published_at=?, updated_at=now() WHERE id=?")
      .run(...v, id);
  } else {
    postId = Number(
      (await db().prepare("INSERT INTO posts (slug, title, excerpt, body, category, cover_image, author, published, published_at) VALUES (?,?,?,?,?,?,?,?,?)").run(...v))
        .lastInsertRowid,
    );
  }
  await logActivity(user, id ? "post.update" : "post.create", title);
  refreshSite();
  redirect(`/admin/posts/${postId}?saved=${Date.now()}`);
}

export async function deletePost(fd: FormData) {
  const user = await requireUser();
  const id = num(fd, "id");
  if (!id) return;
  await db().prepare("DELETE FROM posts WHERE id = ?").run(id);
  await logActivity(user, "post.delete", String(id));
  refreshSite();
  redirect("/admin/posts?deleted=1");
}

/* ============================================================== projects */

export async function saveProject(_prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const id = num(fd, "id");
  const title = str(fd, "title", 200);
  if (!title) return { error: "Title is required" };
  let cover = str(fd, "cover_image", 500);
  const gallery = fd.getAll("keep_gallery").map(String);
  try {
    const file = fd.get("cover_file");
    if (file instanceof File && file.size > 0) cover = (await saveUpload(file, { area: "public", kind: "image", folder: "projects" })).url;
    for (const f of fd.getAll("gallery_files")) {
      if (f instanceof File && f.size > 0) gallery.push((await saveUpload(f, { area: "public", kind: "image", folder: "projects" })).url);
    }
  } catch (e) {
    return { error: (e as Error).message };
  }
  const segment = ["residential", "commercial", "mini-grid"].includes(str(fd, "segment")) ? str(fd, "segment") : "residential";
  const v = [
    await uniqueSlug("projects", str(fd, "slug", 120) || title, id ?? undefined),
    title,
    str(fd, "location", 120),
    segment,
    str(fd, "system_summary", 400),
    str(fd, "body", 30000),
    cover,
    JSON.stringify(gallery.slice(0, 20)),
    str(fd, "completed_on", 20),
    bool(fd, "published"),
  ];
  let projectId = id;
  if (id) {
    await db()
      .prepare("UPDATE projects SET slug=?, title=?, location=?, segment=?, system_summary=?, body=?, cover_image=?, gallery=?, completed_on=?, published=? WHERE id=?")
      .run(...v, id);
  } else {
    projectId = Number(
      (await db()
        .prepare("INSERT INTO projects (slug, title, location, segment, system_summary, body, cover_image, gallery, completed_on, published) VALUES (?,?,?,?,?,?,?,?,?,?)")
        .run(...v)).lastInsertRowid,
    );
  }
  await logActivity(user, id ? "project.update" : "project.create", title);
  refreshSite();
  redirect(`/admin/projects/${projectId}?saved=${Date.now()}`);
}

export async function deleteProject(fd: FormData) {
  const user = await requireUser();
  const id = num(fd, "id");
  if (!id) return;
  await db().prepare("DELETE FROM projects WHERE id = ?").run(id);
  await logActivity(user, "project.delete", String(id));
  refreshSite();
  redirect("/admin/projects?deleted=1");
}

/* ============================================================= downloads */

export async function addDownload(_prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const title = str(fd, "title", 200);
  let url = str(fd, "url", 500);
  let size: number | null = null;
  const file = fd.get("file");
  try {
    if (file instanceof File && file.size > 0) {
      const saved = await saveUpload(file, { area: "public", kind: "document", maxBytes: 25 * 1024 * 1024, folder: "documents" });
      url = saved.url;
      size = saved.size;
    }
  } catch (e) {
    return { error: (e as Error).message };
  }
  if (!title || !(url.startsWith("/media/") || /^https:\/\//.test(url))) return { error: "Add a title and a file or https link" };
  const productId = num(fd, "product_id");
  await db()
    .prepare("INSERT INTO downloads (title, category, product_id, url, size_bytes) VALUES (?,?,?,?,?)")
    .run(title, str(fd, "category", 30) || "datasheet", productId || null, url, size);
  await logActivity(user, "download.add", title);
  refreshSite();
  redirect(`/admin/downloads?saved=${Date.now()}`);
}

export async function deleteDownload(fd: FormData) {
  const user = await requireUser();
  const id = num(fd, "id");
  if (!id) return;
  const row = await db().prepare("SELECT url FROM downloads WHERE id = ?").get(id) as Row | undefined;
  if (row) await deleteUpload(String(row.url));
  await db().prepare("DELETE FROM downloads WHERE id = ?").run(id);
  await logActivity(user, "download.delete", String(id));
  refreshSite();
  redirect("/admin/downloads?deleted=1");
}

/* =============================================================== dealers */

export async function saveDealer(fd: FormData) {
  const user = await requireUser();
  const id = num(fd, "id");
  const name = str(fd, "name", 160);
  const state = str(fd, "state", 40);
  if (!name || !state) redirect("/admin/dealers?error=Name%20and%20state%20are%20required");
  const v = [name, str(fd, "dealer_type", 60) || "Authorised dealer", state, str(fd, "city", 80), str(fd, "address", 300), str(fd, "phone", 30), bool(fd, "published")];
  if (id) await db().prepare("UPDATE dealers SET name=?, dealer_type=?, state=?, city=?, address=?, phone=?, published=? WHERE id=?").run(...v, id);
  else await db().prepare("INSERT INTO dealers (name, dealer_type, state, city, address, phone, published) VALUES (?,?,?,?,?,?,?)").run(...v);
  await logActivity(user, "dealer.save", name);
  refreshSite();
  redirect("/admin/dealers?saved=1");
}

export async function deleteDealer(fd: FormData) {
  const user = await requireUser();
  const id = num(fd, "id");
  if (!id) return;
  await db().prepare("DELETE FROM dealers WHERE id = ?").run(id);
  await logActivity(user, "dealer.delete", String(id));
  refreshSite();
  redirect("/admin/dealers?deleted=1");
}

/* ============================================================== settings */

export async function saveSettings(fd: FormData) {
  const user = await requireUser("admin");
  const stmt = db().prepare("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value");
  for (const key of Object.keys(DEFAULT_SETTINGS)) {
    if (fd.has(key)) {
      let v = str(fd, key, 1000);
      if (["facebook", "instagram", "linkedin", "youtube", "x", "tiktok"].includes(key) && v && !/^https:\/\//.test(v)) v = "";
      await stmt.run(key, v);
    }
  }
  await logActivity(user, "settings.update", "");
  refreshSite();
  redirect("/admin/settings?saved=1");
}

/* ======================================================= website content */

export async function saveContent(_prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const current = await getSiteContent();
  const next: SiteContent = { ...current, solutions: {} };

  for (const [key, value] of Object.entries(DEFAULT_CONTENT)) {
    // An emptied field goes back to the original text, so a heading can never disappear by accident.
    if (typeof value === "string") Object.assign(next, { [key]: str(fd, key, 300) || value });
  }
  next.audiences = lines(str(fd, "audiences", 1000)).slice(0, 20);
  next.steps = textToPairs(str(fd, "steps", 3000)).slice(0, 6);
  next.pillars = textToPairs(str(fd, "pillars", 3000)).slice(0, 8);
  const faqText = str(fd, "faqs", 60000);
  next.faqs = textToFaqs(faqText);
  if (next.faqs.length !== lines(faqText).length) return { error: "Each FAQ needs a topic, a question and an answer on one line, separated by |" };

  for (const s of solutionsFrom(current)) {
    let image = str(fd, `${s.slug}.image`, 500);
    const file = fd.get(`${s.slug}.file`);
    if (file instanceof File && file.size > 0) {
      try {
        image = (await saveUpload(file, { area: "public", kind: "image", folder: "content" })).url;
      } catch (e) {
        return { error: (e as Error).message };
      }
    }
    if (image && !/^(https:\/\/|\/)[^"'()\\\s]+$/.test(image)) return { error: `The photo link for “${s.title}” should start with https://` };
    next.solutions[s.slug] = {
      title: str(fd, `${s.slug}.title`, 80) || s.title,
      short: str(fd, `${s.slug}.short`, 200) || s.short,
      hero: str(fd, `${s.slug}.hero`, 160) || s.hero,
      intro: str(fd, `${s.slug}.intro`, 1000) || s.intro,
      image: image || s.image,
    };
  }

  await db()
    .prepare("INSERT INTO settings (key, value) VALUES ('_content', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value")
    .run(JSON.stringify(next));
  await logActivity(user, "content.update", "");
  refreshSite();
  redirect(`/admin/content?saved=${Date.now()}`);
}

/* ================================================================= users */

export async function createUser(fd: FormData) {
  const user = await requireUser("admin");
  const email = str(fd, "email", 160).toLowerCase();
  const name = str(fd, "name", 120);
  const password = String(fd.get("password") ?? "");
  const role = str(fd, "role") === "admin" ? "admin" : "editor";
  const problem = passwordProblem(password);
  if (!/^\S+@\S+\.\S+$/.test(email) || !name) redirect("/admin/users?error=Enter%20a%20name%20and%20valid%20email");
  if (problem) redirect(`/admin/users?error=${encodeURIComponent(problem)}`);
  try {
    await db().prepare("INSERT INTO users (email, name, password_hash, role) VALUES (?,?,?,?)").run(email, name, hashPassword(password), role);
  } catch {
    redirect("/admin/users?error=A%20user%20with%20that%20email%20already%20exists");
  }
  await logActivity(user, "user.create", `${email} (${role})`);
  redirect("/admin/users?saved=1");
}

export async function updateUser(fd: FormData) {
  const me = await requireUser("admin");
  const id = num(fd, "id");
  if (!id) return;
  const action = str(fd, "action");
  if (id === me.id && action !== "reset") redirect("/admin/users?error=You%20can't%20change%20your%20own%20role%20or%20access%20here");
  if (action === "toggle") {
    await db().prepare("UPDATE users SET active = 1 - active, session_version = session_version + 1 WHERE id = ?").run(id);
  } else if (action === "role") {
    await db().prepare("UPDATE users SET role = CASE role WHEN 'admin' THEN 'editor' ELSE 'admin' END, session_version = session_version + 1 WHERE id = ?").run(id);
  } else if (action === "reset") {
    const pw = String(fd.get("password") ?? "");
    const problem = passwordProblem(pw);
    if (problem) redirect(`/admin/users?error=${encodeURIComponent(problem)}`);
    await db().prepare("UPDATE users SET password_hash = ?, totp_secret = '', session_version = session_version + 1 WHERE id = ?").run(hashPassword(pw), id);
  }
  await logActivity(me, `user.${action}`, String(id));
  redirect("/admin/users?saved=1");
}

export async function changeOwnPassword(fd: FormData) {
  const me = await requireUser();
  const row = await db().prepare("SELECT password_hash FROM users WHERE id = ?").get(me.id) as Row;
  if (!verifyPassword(String(fd.get("current") ?? ""), String(row.password_hash))) redirect("/admin/account?error=Current%20password%20is%20incorrect");
  const pw = String(fd.get("password") ?? "");
  const problem = passwordProblem(pw);
  if (problem) redirect(`/admin/account?error=${encodeURIComponent(problem)}`);
  if (pw !== String(fd.get("confirm") ?? "")) redirect("/admin/account?error=Passwords%20do%20not%20match");
  await db().prepare("UPDATE users SET password_hash = ?, session_version = session_version + 1 WHERE id = ?").run(hashPassword(pw), me.id);
  const v = (await db().prepare("SELECT session_version FROM users WHERE id = ?").get(me.id) as Row).session_version;
  await setSession(me.id, Number(v));
  await logActivity(me, "account.password", "");
  redirect("/admin/account?saved=1");
}

const TOTP_COOKIE = "elhai_totp_setup";

export async function startTotp() {
  await requireUser();
  (await cookies()).set(TOTP_COOKIE, newTotpSecret(), {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/admin",
    maxAge: 600,
  });
  redirect("/admin/account?setup=1");
}

export async function confirmTotp(fd: FormData) {
  const me = await requireUser();
  const store = await cookies();
  const secret = store.get(TOTP_COOKIE)?.value ?? "";
  if (!/^[A-Z2-7]{16,64}$/.test(secret)) redirect("/admin/account?error=Setup%20expired.%20Start%20again.");
  if (!verifyTotp(secret, str(fd, "code", 10))) {
    redirect(`/admin/account?setup=1&error=${encodeURIComponent("That code didn't match. Check your phone's time and try again.")}`);
  }
  store.delete({ name: TOTP_COOKIE, path: "/admin" });
  await db().prepare("UPDATE users SET totp_secret = ? WHERE id = ?").run(secret, me.id);
  await logActivity(me, "account.2fa-on", "");
  redirect("/admin/account?saved=1");
}

export async function disableTotp(fd: FormData) {
  const me = await requireUser();
  const row = await db().prepare("SELECT password_hash FROM users WHERE id = ?").get(me.id) as Row;
  if (!verifyPassword(String(fd.get("current") ?? ""), String(row.password_hash))) redirect("/admin/account?error=Password%20is%20incorrect");
  await db().prepare("UPDATE users SET totp_secret = '' WHERE id = ?").run(me.id);
  await logActivity(me, "account.2fa-off", "");
  redirect("/admin/account?saved=1");
}

export async function deleteSubscriber(fd: FormData) {
  const me = await requireUser();
  const id = num(fd, "id");
  if (id) await db().prepare("DELETE FROM newsletter WHERE id = ?").run(id);
  await logActivity(me, "subscriber.delete", String(id));
  redirect("/admin/subscribers?deleted=1");
}
