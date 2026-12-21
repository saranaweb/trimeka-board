import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/auth';
import { getBoard, saveBoard } from '@/lib/store';
import { cleanHtml } from '@/lib/sanitize';

export const dynamic = 'force-dynamic';
const noStore = { 'Cache-Control': 'no-store' };

export async function GET() {
  return NextResponse.json(await getBoard(), { headers: noStore });
}

export async function PUT(request) {
  if (!isAdmin()) {
    return NextResponse.json({ error: 'Tidak diizinkan.' }, { status: 401, headers: noStore });
  }
  let body = {};
  try { body = await request.json(); } catch {}
  if (typeof body.html !== 'string' || body.html.length > 200_000) {
    return NextResponse.json({ error: 'Isi tidak valid atau terlalu panjang.' }, { status: 400 });
  }
  try {
    const board = await saveBoard(cleanHtml(body.html));
    return NextResponse.json(board, { headers: noStore });
  } catch (e) {
    return NextResponse.json({ error: e.message || 'Gagal menyimpan.' }, { status: 500 });
  }
}
