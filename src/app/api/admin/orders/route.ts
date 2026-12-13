import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { requireOwner } from '@/lib/auth';

export async function GET() {
  const auth = await requireOwner();
  if ('error' in auth) return auth.error;

  const db = await getDb();
  const orders = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all() as Array<Record<string, unknown>>;
  const getItems = db.prepare('SELECT * FROM order_items WHERE order_id = ?');

  const enriched = orders.map((o) => ({
    ...o,
    items: getItems.all(String(o.id)),
  }));

  return NextResponse.json({ orders: enriched });
}
