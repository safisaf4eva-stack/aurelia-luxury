import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { utr_number } = await request.json();
    const utr = String(utr_number || '').trim();
    if (utr.length < 8 || utr.length > 40) {
      return NextResponse.json(
        { error: 'Please enter a valid 12-digit UPI UTR / Reference number (minimum 8 characters).' },
        { status: 400 }
      );
    }

    const db = await getDb();
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(params.id) as
      | { id: string; payment_status: string }
      | undefined;

    if (!order) {
      return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
    }

    if (order.payment_status === 'PAID') {
      return NextResponse.json({ error: 'This order is already verified and paid.' }, { status: 400 });
    }

    // Security: NEVER auto-approve payment on customer-entered UTR.
    // Strictly keep status as PAYMENT VERIFICATION PENDING until owner verifies.
    db.prepare(`
      UPDATE orders
      SET utr_number = ?,
          payment_status = 'PAYMENT VERIFICATION PENDING',
          order_status = 'PAYMENT VERIFICATION PENDING'
      WHERE id = ?
    `).run(utr, params.id);
  await db.flush();

    return NextResponse.json({
      success: true,
      order_id: params.id,
      utr_number: utr,
      payment_status: 'PAYMENT VERIFICATION PENDING',
      order_status: 'PAYMENT VERIFICATION PENDING',
      message: 'UTR reference submitted. Your order is awaiting owner payment verification.',
    });
  } catch (err) {
    console.error('POST /api/orders/[id]/utr error:', err);
    return NextResponse.json({ error: 'Failed to submit UTR reference.' }, { status: 500 });
  }
}
