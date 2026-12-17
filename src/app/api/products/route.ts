import { NextRequest, NextResponse } from 'next/server';
import { getDb, formatProduct, ProductRow } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const db = await getDb(true);
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category')?.trim() || '';
    const collection = searchParams.get('collection')?.trim() || '';
    const search = searchParams.get('search')?.trim() || '';
    const tag = searchParams.get('tag')?.trim() || '';
    const sort = searchParams.get('sort')?.trim() || 'featured';
    const minPrice = Number(searchParams.get('minPrice') || 0);
    const maxPrice = Number(searchParams.get('maxPrice') || 0);

    const conditions: string[] = [];
    const params: unknown[] = [];

    if (category && category !== 'All') {
      conditions.push('LOWER(TRIM(category)) = LOWER(TRIM(?))');
      params.push(category);
    }
    if (collection) {
      conditions.push('LOWER(TRIM(collection_slug)) = LOWER(TRIM(?))');
      params.push(collection);
    }
    if (search) {
      conditions.push('(name LIKE ? OR category LIKE ? OR description LIKE ?)');
      const like = `%${search}%`;
      params.push(like, like, like);
    }
    if (tag === 'best-seller') conditions.push('is_best_seller = 1');
    if (tag === 'new-arrival') conditions.push('is_new_arrival = 1');
    if (tag === 'trending') conditions.push('is_trending = 1');
    if (tag === 'exclusive') conditions.push('is_exclusive = 1');
    if (minPrice > 0) {
      conditions.push('price_inr >= ?');
      params.push(minPrice);
    }
    if (maxPrice > 0) {
      conditions.push('price_inr <= ?');
      params.push(maxPrice);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    let orderBy = 'ORDER BY is_exclusive DESC, is_best_seller DESC, id ASC';
    if (sort === 'price-asc') orderBy = 'ORDER BY price_inr ASC, id ASC';
    if (sort === 'price-desc') orderBy = 'ORDER BY price_inr DESC, id ASC';
    if (sort === 'newest') orderBy = 'ORDER BY is_new_arrival DESC, id DESC';

    const rows = db.prepare(`SELECT * FROM products ${where} ${orderBy}`).all(...params) as ProductRow[];
    const catRows = db.prepare("SELECT DISTINCT category FROM products WHERE TRIM(category) != '' ORDER BY category ASC").all() as Array<{ category: string }>;
    return NextResponse.json(
      {
        products: rows.map(formatProduct),
        categories: catRows.map((c) => c.category),
        total: rows.length,
      },
      { headers: { 'Cache-Control': 'no-store, max-age=0' } }
    );
  } catch (err) {
    console.error('GET /api/products error:', err);
    return NextResponse.json({ error: 'Failed to load products' }, { status: 500 });
  }
}
