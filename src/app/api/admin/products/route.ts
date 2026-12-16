import { NextRequest, NextResponse } from 'next/server';
import { getDb, formatProduct, ProductRow } from '@/lib/db';
import { requireOwner } from '@/lib/auth';

export async function GET() {
  const auth = await requireOwner();
  if ('error' in auth) return auth.error;

  const db = await getDb();
  const rows = db.prepare('SELECT * FROM products ORDER BY id DESC').all() as ProductRow[];
  return NextResponse.json({ products: rows.map(formatProduct) });
}

export async function POST(request: NextRequest) {
  const auth = await requireOwner();
  if ('error' in auth) return auth.error;

  try {
    const body = await request.json();
    const {
      name,
      category,
      collection_slug,
      price_inr,
      compare_at_inr,
      description,
      material_note,
      image_url,
      stock,
      is_best_seller,
      is_new_arrival,
      is_trending,
      is_exclusive,
    } = body;

    if (!name?.trim() || !category?.trim() || !price_inr || !description?.trim() || !image_url?.trim()) {
      return NextResponse.json(
        { error: 'Name, category, price, description, and image URL are required.' },
        { status: 400 }
      );
    }

    const db = await getDb(true);
    const slug = `${name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}-${Date.now().toString().slice(-4)}`;
    const info = db.prepare(`
      INSERT INTO products (
        slug, name, category, collection_slug, price_inr, compare_at_inr,
        description, material_note, image_url, stock,
        is_best_seller, is_new_arrival, is_trending, is_exclusive
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      slug,
      name.trim(),
      category.trim(),
      String(collection_slug || '').trim(),
      Math.max(1, Math.round(Number(price_inr))),
      compare_at_inr ? Math.round(Number(compare_at_inr)) : null,
      description.trim(),
      String(material_note || 'Handcrafted artisanal jewellery').trim(),
      image_url.trim(),
      Math.max(0, Math.round(Number(stock ?? 10))),
      is_best_seller ? 1 : 0,
      is_new_arrival ? 1 : 0,
      is_trending ? 1 : 0,
      is_exclusive ? 1 : 0
    );

    const created = db.prepare('SELECT * FROM products WHERE id = ?').get(info.lastInsertRowid) as ProductRow;
    return NextResponse.json({ product: formatProduct(created) }, { status: 201 });
  } catch (err) {
    console.error('POST /api/admin/products error:', err);
    return NextResponse.json({ error: 'Failed to create product.' }, { status: 500 });
  }
}
