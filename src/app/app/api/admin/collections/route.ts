import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { requireOwner } from '@/lib/auth';

export async function GET() {
  const auth = await requireOwner();
  if ('error' in auth) return auth.error;
  const db = await getDb();
  const collections = db.prepare('SELECT * FROM collections ORDER BY sort_order ASC, id ASC').all();
  return NextResponse.json({ collections });
}

export async function POST(request: NextRequest) {
  const auth = await requireOwner();
  if ('error' in auth) return auth.error;

  try {
    const { name, subtitle, description, image_url } = await request.json();
    if (!name?.trim()) {
      return NextResponse.json({ error: 'Collection name is required.' }, { status: 400 });
    }
    const slug = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const db = await getDb();
    const info = db.prepare(`
      INSERT INTO collections (slug, name, subtitle, description, image_url, sort_order)
      VALUES (?, ?, ?, ?, ?, 10)
    `).run(
      slug,
      name.trim(),
      String(subtitle || '').trim(),
      String(description || '').trim(),
      String(image_url || '/images/products/prod-01.jpg').trim()
    );
    const created = db.prepare('SELECT * FROM collections WHERE id = ?').get(info.lastInsertRowid);
    return NextResponse.json({ collection: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to create collection (slug may already exist).' }, { status: 400 });
  }
}
