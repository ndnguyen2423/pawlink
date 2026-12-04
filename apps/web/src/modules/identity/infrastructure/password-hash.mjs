// Salted scrypt password hashing built on node:crypto (no dependency).
// Plain JavaScript on purpose: the seed script (plain Node) and the app share
// this single implementation so hashes always verify.
import {
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCallback);

const COST = 16384; // N
const BLOCK = 8; // r
const PARALLEL = 1; // p
const KEY_LENGTH = 64;
const SALT_LENGTH = 16;

/**
 * @param {string} password
 * @returns {Promise<string>} `scrypt$N$r$p$salt$hash` with base64 parts
 */
export async function hashPassword(password) {
  const salt = randomBytes(SALT_LENGTH);
  const key = await scrypt(password, salt, KEY_LENGTH, {
    N: COST,
    r: BLOCK,
    p: PARALLEL,
  });
  return [
    "scrypt",
    COST,
    BLOCK,
    PARALLEL,
    salt.toString("base64"),
    Buffer.from(key).toString("base64"),
  ].join("$");
}

/**
 * Constant-time comparison. Returns false for any malformed stored value.
 * @param {string} password
 * @param {string} stored
 * @returns {Promise<boolean>}
 */
export async function verifyPassword(password, stored) {
  const parts = stored.split("$");
  if (parts.length !== 6 || parts[0] !== "scrypt") return false;
  const [, n, r, p, saltB64, hashB64] = parts;
  const cost = Number(n);
  const block = Number(r);
  const parallel = Number(p);
  if (![cost, block, parallel].every((v) => Number.isInteger(v) && v > 0)) {
    return false;
  }
  const salt = Buffer.from(saltB64 ?? "", "base64");
  const expected = Buffer.from(hashB64 ?? "", "base64");
  if (salt.length === 0 || expected.length === 0) return false;
  const actual = Buffer.from(
    await scrypt(password, salt, expected.length, {
      N: cost,
      r: block,
      p: parallel,
    }),
  );
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
