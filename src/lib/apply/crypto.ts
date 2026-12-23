import "server-only";
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

/** AES-256-GCM. Layout: 12-byte IV, 16-byte tag, ciphertext. `aad` binds a value to its row so it can't be moved to another one. */
function key() {
  const k = Buffer.from(process.env.APP_DATA_KEY || "", "base64");
  if (k.length !== 32) throw new Error("APP_DATA_KEY is missing or not 32 bytes");
  return k;
}

export function seal(plain: Buffer | string, aad: string): string {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key(), iv);
  c.setAAD(Buffer.from(aad));
  const body = Buffer.concat([c.update(typeof plain === "string" ? Buffer.from(plain, "utf8") : plain), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), body]).toString("base64");
}

export function open(sealed: string, aad: string): Buffer {
  const b = Buffer.from(sealed, "base64");
  const d = createDecipheriv("aes-256-gcm", key(), b.subarray(0, 12));
  d.setAAD(Buffer.from(aad));
  d.setAuthTag(b.subarray(12, 28));
  return Buffer.concat([d.update(b.subarray(28)), d.final()]);
}

export const sealJson = (v: unknown, aad: string) => seal(JSON.stringify(v), aad);
export const openJson = <T,>(s: string, aad: string): T => JSON.parse(open(s, aad).toString("utf8")) as T;
