import { NextResponse } from 'next/server';
import { COOKIE, TTL, checkPin, createToken, isAdmin, pinConfigured } from '@/lib/auth';
import { rateLimit, rateReset } from '@/lib/store';

export const dynamic = 'force-dynamic';
const noStore = { 'Cache-Control': 'no-store' };

export async function GET() {
  return NextResponse.json({ admin: isAdmin() }, { headers: noStore });
}

export async function POST(request) {
  if (!pinConfigured()) {
    return NextResponse.json({ error: 'ADMIN_PIN belum diatur di server.' }, { status: 500 });
  }
  const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  const id = `auth:${ip}`;
  const rl = await rateLimit(id, 5, 900); // maks. 5 percobaan per 15 menit per IP
  if (!rl.ok) {
    return NextResponse.json(
      { error: 'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.' },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfter || 900) } }
    );
  }
  let body = {};
  try { body = await request.json(); } catch {}
  const pin = typeof body.pin === 'string' ? body.pin : '';
  if (!checkPin(pin)) {
    return NextResponse.json({ error: 'PIN salah.' }, { status: 401, headers: noStore });
  }
  await rateReset(id);
  const res = NextResponse.json({ admin: true }, { headers: noStore });
  res.cookies.set(COOKIE, createToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: TTL,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ admin: false }, { headers: noStore });
  res.cookies.set(COOKIE, '', { path: '/', maxAge: 0 });
  return res;
}
