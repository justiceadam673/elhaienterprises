import "server-only";
import crypto from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";
import { clientIp } from "./ratelimit";

export const SESSION_COOKIE = "elhai_admin";
const SESSION_HOURS = 12;

export type Role = "admin" | "editor";
export interface AdminUser {
  id: number;
  email: string;
  name: string;
  role: Role;
  totpEnabled: boolean;
}

/* ------------------------------------------------------------- passwords */

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt.toString("base64")}$${hash.toString("base64")}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [scheme, saltB64, hashB64] = stored.split("$");
  if (scheme !== "scrypt" || !saltB64 || !hashB64) return false;
  const expected = Buffer.from(hashB64, "base64");
  const actual = crypto.scryptSync(password, Buffer.from(saltB64, "base64"), expected.length, { N: 16384, r: 8, p: 1 });
  return crypto.timingSafeEqual(expected, actual);
}

export function passwordProblem(pw: string): string | null {
  if (pw.length < 10) return "Use at least 10 characters.";
  if (!/[a-zA-Z]/.test(pw) || !/\d/.test(pw)) return "Use a mix of letters and numbers.";
  return null;
}

/* --------------------------------------------------------------- secrets */

let cachedSecret: string | undefined;

export async function sessionSecret(): Promise<string> {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 32) return process.env.SESSION_SECRET;
  if (cachedSecret) return cachedSecret;
  const conn = db();
  await conn
    .prepare("INSERT INTO settings (key, value) VALUES ('_session_secret', ?) ON CONFLICT (key) DO NOTHING")
    .run(crypto.randomBytes(48).toString("base64url"));
  const row = (await conn.prepare("SELECT value FROM settings WHERE key = '_session_secret'").get()) as { value: string };
  cachedSecret = row.value;
  return cachedSecret;
}

async function sign(payload: string) {
  return crypto.createHmac("sha256", await sessionSecret()).update(payload).digest("base64url");
}

/* -------------------------------------------------------------- sessions */

export async function createSessionToken(userId: number, version: number) {
  const payload = Buffer.from(
    JSON.stringify({ u: userId, v: version, e: Date.now() + SESSION_HOURS * 3600_000 }),
  ).toString("base64url");
  return `${payload}.${await sign(payload)}`;
}

export async function readSessionToken(token: string | undefined): Promise<{ u: number; v: number } | null> {
  if (!token) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = await sign(payload);
  if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString());
    if (typeof data.e !== "number" || data.e < Date.now()) return null;
    return { u: Number(data.u), v: Number(data.v) };
  } catch {
    return null;
  }
}

export async function setSession(userId: number, version: number) {
  const store = await cookies();
  store.set(SESSION_COOKIE, await createSessionToken(userId, version), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_HOURS * 3600,
  });
}

export async function clearSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

export async function getCurrentUser(): Promise<AdminUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const data = await readSessionToken(token);
  if (!data) return null;
  const row = await db()
    .prepare("SELECT id, email, name, role, totp_secret, session_version, active FROM users WHERE id = ?")
    .get(data.u) as Record<string, unknown> | undefined;
  if (!row || !row.active || Number(row.session_version) !== data.v) return null;
  return {
    id: Number(row.id),
    email: String(row.email),
    name: String(row.name),
    role: String(row.role) as Role,
    totpEnabled: Boolean(row.totp_secret),
  };
}

/** Use at the top of every admin page and server action. */
export async function requireUser(role?: Role): Promise<AdminUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  if (role === "admin" && user.role !== "admin") redirect("/admin?denied=1");
  return user;
}

export async function logActivity(user: AdminUser | null, action: string, detail = "") {
  const ip = clientIp(await headers());
  await db()
    .prepare("INSERT INTO activity (user_id, user_email, action, detail, ip) VALUES (?, ?, ?, ?, ?)")
    .run(user?.id ?? null, user?.email ?? "", action, detail.slice(0, 500), ip);
}

export async function userCount(): Promise<number> {
  return Number(((await db().prepare("SELECT COUNT(*) n FROM users").get()) as { n: number }).n);
}

/**
 * On the public Vercel site, first-time setup is closed so a stranger cannot claim the dashboard.
 * Create the first admin on a preview deployment (which needs a Vercel sign-in), or with ADMIN_EMAIL / ADMIN_PASSWORD.
 */
export const setupOpen = () => process.env.VERCEL_ENV !== "production";

/** Creates the first admin from ADMIN_EMAIL / ADMIN_PASSWORD env vars if there are no users yet. */
export async function ensureEnvAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || (await userCount()) > 0) return;
  await db()
    .prepare("INSERT INTO users (email, name, password_hash, role) VALUES (?, ?, ?, 'admin')")
    .run(email, "Administrator", hashPassword(password));
}

/* ------------------------------------------------------------------ TOTP */

const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function newTotpSecret() {
  const bytes = crypto.randomBytes(20);
  let bits = "";
  for (const b of bytes) bits += b.toString(2).padStart(8, "0");
  let out = "";
  for (let i = 0; i + 5 <= bits.length; i += 5) out += B32[parseInt(bits.slice(i, i + 5), 2)];
  return out;
}

function base32Decode(s: string) {
  let bits = "";
  for (const c of s.replace(/=+$/, "").toUpperCase()) {
    const v = B32.indexOf(c);
    if (v < 0) continue;
    bits += v.toString(2).padStart(5, "0");
  }
  const bytes = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) bytes.push(parseInt(bits.slice(i, i + 8), 2));
  return Buffer.from(bytes);
}

function totpAt(secret: string, counter: number) {
  const buf = Buffer.alloc(8);
  buf.writeBigUInt64BE(BigInt(counter));
  const h = crypto.createHmac("sha1", base32Decode(secret)).update(buf).digest();
  const o = h[h.length - 1] & 0xf;
  const code = ((h.readUInt32BE(o) & 0x7fffffff) % 1_000_000).toString();
  return code.padStart(6, "0");
}

export function verifyTotp(secret: string, code: string) {
  const clean = code.replace(/\s/g, "");
  if (!/^\d{6}$/.test(clean)) return false;
  const counter = Math.floor(Date.now() / 30000);
  return [-1, 0, 1].some((d) => totpAt(secret, counter + d) === clean);
}

export function totpUri(secret: string, email: string, issuer = "Elhai Enterprise Admin") {
  return `otpauth://totp/${encodeURIComponent(issuer)}:${encodeURIComponent(email)}?secret=${secret}&issuer=${encodeURIComponent(issuer)}&period=30&digits=6`;
}
