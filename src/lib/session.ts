import "server-only";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { scrypt as _scrypt, randomBytes, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(_scrypt) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;

const COOKIE = "session";
const DAYS = 14;

import type { Client } from "./client-shared";
import { storedClients, sessionSecret } from "./admin-store";
export type { Client };

export type Session = { email: string; name: string };

function secret() {
  const s = process.env.AUTH_SECRET;
  // senza AUTH_SECRET si usa una chiave generata una volta e salvata nel volume dei dati
  return new TextEncoder().encode(s && s.length >= 32 ? s : sessionSecret());
}

export function authReady() {
  return !!secret() && clients().length > 0;
}

/** Clienti creati dal pannello /login, piu' quelli eventualmente in CLIENT_USERS (JSON) nell'ambiente. */
export function clients(): Client[] {
  let env: Client[] = [];
  try {
    const v = JSON.parse(process.env.CLIENT_USERS || "[]");
    env = Array.isArray(v) ? v : [];
  } catch {}
  const stored = storedClients();
  const seen = new Set(stored.map((c) => c.email.toLowerCase()));
  return [...stored, ...env.filter((c) => !seen.has(c.email.toLowerCase()))];
}

export function findClient(email: string) {
  return clients().find((c) => c.email.toLowerCase() === email.toLowerCase());
}

/** hash nel formato "scrypt:<sale hex>:<chiave hex>" */
export async function hashPassword(pw: string) {
  const salt = randomBytes(16);
  const key = await scrypt(pw, salt, 64);
  return `scrypt:${salt.toString("hex")}:${key.toString("hex")}`;
}

export async function verifyPassword(pw: string, stored: string) {
  const [alg, saltHex, keyHex] = stored.split(":");
  if (alg !== "scrypt" || !saltHex || !keyHex) return false;
  const key = await scrypt(pw, Buffer.from(saltHex, "hex"), 64);
  const want = Buffer.from(keyHex, "hex");
  return want.length === key.length && timingSafeEqual(want, key);
}

export async function createSession(s: Session) {
  const k = secret();
  if (!k) throw new Error("AUTH_SECRET mancante");
  const expires = new Date(Date.now() + DAYS * 864e5);
  // v lega la sessione alla password attuale: cambiandola o eliminando il cliente, le sessioni aperte decadono
  const c = findClient(s.email);
  const token = await new SignJWT({ ...s, v: c ? c.hash.slice(-16) : "" }).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime(expires).sign(k);
  (await cookies()).set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", expires });
}

export async function readSession(): Promise<Session | null> {
  const k = secret();
  const token = (await cookies()).get(COOKIE)?.value;
  if (!k || !token) return null;
  try {
    const { payload } = await jwtVerify(token, k, { algorithms: ["HS256"] });
    const c = findClient(String(payload.email));
    if (!c || payload.v !== c.hash.slice(-16)) return null;
    return { email: c.email, name: c.name };
  } catch {
    return null;
  }
}

export async function deleteSession() {
  (await cookies()).delete(COOKIE);
}

/* Tentativi di accesso: al massimo 5 ogni 10 minuti per indirizzo, in memoria. */
const tries = new Map<string, number[]>();
export function rateLimited(key: string) {
  const now = Date.now();
  const list = (tries.get(key) ?? []).filter((t) => now - t < 10 * 60e3);
  list.push(now);
  tries.set(key, list);
  return list.length > 5;
}

/**
 * Credenziali della schermata di manutenzione, dall'ambiente: GATE_USER e GATE_PASSWORD (testo semplice)
 * oppure GATE_USER e GATE_HASH (scrypt, generato con scripts/hash-password.mjs).
 * Se non ci sono, valgono gli account di CLIENT_USERS.
 */
export function gateConfigured() {
  return !!secret() && (!!process.env.GATE_USER && !!(process.env.GATE_PASSWORD || process.env.GATE_HASH) || clients().length > 0);
}

export async function checkGate(user: string, password: string): Promise<{ id: string; name: string } | null> {
  const u = process.env.GATE_USER;
  const plain = process.env.GATE_PASSWORD;
  const hash = process.env.GATE_HASH;
  if (u && (plain || hash)) {
    const same = u.toLowerCase() === user.toLowerCase();
    let ok = false;
    if (hash) ok = await verifyPassword(password, same ? hash : "scrypt:00:00");
    else {
      const a = Buffer.from(password);
      const b = Buffer.from(plain!);
      ok = a.length === b.length && timingSafeEqual(a, b);
    }
    if (same && ok) return { id: u, name: u };
    if (same || !clients().length) return null;
  }
  const c = findClient(user);
  const ok = c ? await verifyPassword(password, c.hash) : await verifyPassword(password, "scrypt:00:00").then(() => false);
  return c && ok ? { id: c.email, name: c.name } : null;
}
