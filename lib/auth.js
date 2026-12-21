import crypto from 'node:crypto';
import { cookies } from 'next/headers';

export const COOKIE = 'trimeka_session';
export const TTL = 60 * 60 * 8; // sesi edit berlaku 8 jam

const sha = (v) => crypto.createHash('sha256').update(String(v)).digest();
// Kunci memuat PIN: mengganti ADMIN_PIN otomatis mencabut semua sesi lama.
const key = () => `${process.env.SESSION_SECRET || ''}|${process.env.ADMIN_PIN || ''}`;
const sign = (v) => crypto.createHmac('sha256', key()).update(v).digest('hex');

export const pinConfigured = () => Boolean(process.env.ADMIN_PIN);

export function checkPin(input) {
  if (!pinConfigured()) return false;
  return crypto.timingSafeEqual(sha(input), sha(process.env.ADMIN_PIN));
}

export function createToken() {
  const exp = String(Math.floor(Date.now() / 1000) + TTL);
  return `${exp}.${sign(exp)}`;
}

export function isAdmin() {
  if (!pinConfigured()) return false;
  const token = cookies().get(COOKIE)?.value;
  if (!token) return false;
  const [exp, sig] = token.split('.');
  if (!exp || !sig || Number(exp) < Date.now() / 1000) return false;
  const a = Buffer.from(sig);
  const b = Buffer.from(sign(exp));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
