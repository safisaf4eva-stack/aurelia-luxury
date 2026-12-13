import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const { code, subtotal } = await request.json();
    const normalized = String(code || '').trim().toUpperCase();
    const sub = Number(subtotal || 0);
    if (!normalized) {
      return NextResponse.json({ error: 'Please enter a discount code.' }, { status: 400 });
    }
    const db = await getDb();
    const row = db
      .prepare('SELECT * FROM discount_codes WHERE code = ? AND active = 1')
      .get(normalized) as { code: string; type: string; value: number; min_order_inr: number } | undefined;

    if (!row) {
      return NextResponse.json({ error: 'Invalid or expired discount code.' }, { status: 404 });
    }
    if (sub < row.min_order_inr) {
      return NextResponse.json(
        { error: `Code ${row.code} requires a minimum order of ₹${row.min_order_inr.toLocaleString('en-IN')}.` },
        { status: 400 }
      );
    }

    const discountInr =
      row.type === 'percent' ? Math.round((sub * row.value) / 100) : Math.min(row.value, sub);

    return NextResponse.json({
      valid: true,
      code: row.code,
      type: row.type,
      value: row.value,
      discount_inr: discountInr,
    });
  } catch {
    return NextResponse.json({ error: 'Failed to validate discount code.' }, { status: 500 });
  }
}
