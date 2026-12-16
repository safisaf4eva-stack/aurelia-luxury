import { NextRequest, NextResponse } from 'next/server';
import { getDb, formatProduct, ProductRow } from '@/lib/db';
import { requireOwner } from '@/lib/auth';

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await requireOwner();
  if ('error' in auth) return auth.error;

  try {
    const id = Number(params.id);
    const db = await getDb(true);
    const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as ProductRow | undefined;
    if (!existing) {
      return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
    }

    const body = await request.json();
    const updated = {
      name: body.name !== undefined ? String(body.name).trim() : existing.name,
      category: body.category !== undefined ? String(body.category).trim() : existing.category,
      collection_slug: body.collection_slug !== undefined ? String(body.collection_slug).trim() : existing.collection_slug,
      price_inr: body.price_inr !== undefined ? Math.max(1, Math.round(Number(body.price_inr))) : existing.price_inr,
      compare_at_inr: body.compare_at_inr !== undefined ? (body.compare_at_inr ? Math.round(Number(body.compare_at_inr)) : null) : existing.compare_at_inr,
      description: body.description !== undefined ? String(body.description).trim() : existing.description,
      material_note: body.material_note !== undefined ? String(body.material_note).trim() : existing.material_note,
      image_url: body.image_url !== undefined ? String(body.image_url).trim() : existing.image_url,
      stock: body.stock !== undefined ? Math.max(0, Math.round(Number(body.stock))) : existing.stock,
      is_best_seller: body.is_best_seller !== undefined ? (body.is_best_seller ? 1 : 0) : existing.is_best_seller,
      is_new_arrival: body.is_new_arrival !== undefined ? (body.is_new_arrival ? 1 : 0) : existing.is_new_arrival,
      is_trending: body.is_trending !== undefined ? (body.is_trending ? 1 : 0) : existing.is_trending,
      is_exclusive: body.is_exclusive !== undefined ? (body.is_exclusive ? 1 : 0) : existing.is_exclusive,
    };

    db.prepare(`
      UPDATE products SET
        name = @name, category = @category, collection_slug = @collection_slug,
        price_inr = @price_inr, compare_at_inr = @compare_at_inr,
        description = @description, material_note = @material_note,
        image_url = @image_url, stock = @stock,
        is_best_seller = @is_best_seller, is_new_arrival = @is_new_arrival,
        is_trending = @is_trending, is_exclusive = @is_exclusive,
        updated_at = datetime('now')
      WHERE id = @id
    `).run({ ...updated, id });
await db.flush();
    const row = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as ProductRow;
    return NextResponse.json({ product: formatProduct(row) });
  } catch (err) {
    console.error('PATCH /api/admin/products/[id] error:', err);
    return NextResponse.json({ error: 'Failed to update product.' }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await requireOwner();
  if ('error' in auth) return auth.error;

  const id = Number(params.id);
  const db = await getDb(true);
  const info = db.prepare('DELETE FROM products WHERE id = ?').run(id);
  if (info.changes === 0) {
    return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
  }await db.flush();
  return NextResponse.json({ deleted: true, id });
}
