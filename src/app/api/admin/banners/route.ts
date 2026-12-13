import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { requireOwner } from '@/lib/auth';

export async function GET() {
  const auth = await requireOwner();
  if ('error' in auth) return auth.error;
  const db = await getDb();
  const banners = db.prepare('SELECT * FROM banners ORDER BY id ASC').all();
  return NextResponse.json({ banners });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireOwner();
  if ('error' in auth) return auth.error;

  try {
    const { slot, headline, subheadline, cta_text, cta_href, active } = await request.json();
    if (!slot) {
      return NextResponse.json({ error: 'Banner slot is required.' }, { status: 400 });
    }
    const db = await getDb();
    db.prepare(`
      UPDATE banners
      SET headline = COALESCE(?, headline),
          subheadline = COALESCE(?, subheadline),
          cta_text = COALESCE(?, cta_text),
          cta_href = COALESCE(?, cta_href),
          active = COALESCE(?, active)
      WHERE slot = ?
    `).run(
      headline ?? null,
      subheadline ?? null,
      cta_text ?? null,
      cta_href ?? null,
      active !== undefined ? (active ? 1 : 0) : null,
      slot
    );
    const updated = db.prepare('SELECT * FROM banners WHERE slot = ?').get(slot);
    return NextResponse.json({ banner: updated });
  } catch {
    return NextResponse.json({ error: 'Failed to update banner.' }, { status: 500 });
  }
}
