import { Redis } from '@upstash/redis';

const KEY = 'trimeka:board';
export const DEFAULT_HTML =
  '<h2>Selamat datang di Trimeka Board</h2><p>Belum ada pengumuman.</p>';

// Cadangan in-memory hanya untuk pengembangan lokal tanpa Redis.
const mem = (globalThis.__trimeka ??= { board: null, rl: new Map() });
let redis;

function client() {
  if (redis) return redis;
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (url && token) redis = new Redis({ url, token });
  return redis || null;
}

const fallback = () => ({ html: DEFAULT_HTML, updatedAt: null });

export async function getBoard() {
  try {
    const r = client();
    const data = r ? await r.get(KEY) : mem.board;
    return data && typeof data.html === 'string' ? data : fallback();
  } catch {
    return fallback();
  }
}

export async function saveBoard(html) {
  const board = { html, updatedAt: new Date().toISOString() };
  const r = client();
  if (r) await r.set(KEY, board);
  else if (process.env.NODE_ENV !== 'production') mem.board = board;
  else throw new Error('Penyimpanan belum dikonfigurasi (Upstash Redis).');
  return board;
}

export async function rateLimit(id, limit, windowSec) {
  try {
    const r = client();
    if (r) {
      const k = `trimeka:rl:${id}`;
      const n = await r.incr(k);
      if (n === 1) await r.expire(k, windowSec);
      return { ok: n <= limit, retryAfter: windowSec };
    }
    const now = Date.now();
    const e = mem.rl.get(id);
    if (!e || e.reset < now) {
      mem.rl.set(id, { n: 1, reset: now + windowSec * 1000 });
      return { ok: true };
    }
    e.n += 1;
    return { ok: e.n <= limit, retryAfter: Math.ceil((e.reset - now) / 1000) };
  } catch {
    return { ok: true };
  }
}

export async function rateReset(id) {
  try {
    const r = client();
    if (r) await r.del(`trimeka:rl:${id}`);
    else mem.rl.delete(id);
  } catch {}
}
