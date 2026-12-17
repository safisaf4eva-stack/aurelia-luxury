import { NextRequest, NextResponse } from 'next/server';
import { getDb, formatProduct, ProductRow } from '@/lib/db';

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const db = await getDb(true);
    const idOrSlug = params.id;
    const isNumeric = /^\d+$/.test(idOrSlug);
    const row = isNumeric
      ? (db.prepare('SELECT * FROM products WHERE id = ?').get(Number(idOrSlug)) as ProductRow | undefined)
      : (db.prepare('SELECT * FROM products WHERE slug = ?').get(idOrSlug) as ProductRow | undefined);

    if (!row) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }
    const related = db
      .prepare('SELECT * FROM products WHERE category = ? AND id != ? LIMIT 4')
      .all(row.category, row.id) as ProductRow[];

    return NextResponse.json({
      product: formatProduct(row),
      related: related.map(formatProduct),
    });
  } catch (err) {
    console.error('GET /api/products/[id] error:', err);
    return NextResponse.json({ error: 'Failed to fetch product' }, { status: 500 });
  }
}
