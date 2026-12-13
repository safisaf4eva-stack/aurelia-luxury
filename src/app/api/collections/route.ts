import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET() {
  try {
    const db = await getDb();
    const collections = db.prepare('SELECT * FROM collections ORDER BY sort_order ASC, id ASC').all();
    return NextResponse.json({ collections });
  } catch (err) {
    console.error('GET /api/collections error:', err);
    return NextResponse.json({ error: 'Failed to load collections' }, { status: 500 });
  }
}
