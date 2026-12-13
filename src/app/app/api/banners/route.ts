import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET() {
  try {
    const db = await getDb();
    const banners = db.prepare('SELECT * FROM banners WHERE active = 1').all();
    return NextResponse.json({ banners });
  } catch (err) {
    console.error('GET /api/banners error:', err);
    return NextResponse.json({ error: 'Failed to load banners' }, { status: 500 });
  }
}
