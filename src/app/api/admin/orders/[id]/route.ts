import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { requireOwner } from '@/lib/auth';

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await requireOwner();
  if ('error' in auth) return auth.error;

  try {
    const db = await getDb();
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(params.id) as
      | { id: string; payment_status: string; order_status: string; payment_notes: string }
      | undefined;

    if (!order) {
      return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
    }

    const body = await request.json();
    const action = body.action as string | undefined;
    const deliveryStatus = body.order_status as string | undefined;
    const paymentNotes = body.payment_notes !== undefined ? String(body.payment_notes) : order.payment_notes;

    if (action === 'approve_payment') {
      db.prepare(`
        UPDATE orders
        SET payment_status = 'PAID',
            order_status = CASE WHEN order_status = 'PAYMENT VERIFICATION PENDING' THEN 'CONFIRMED' ELSE order_status END,
            verified_at = datetime('now'),
            payment_notes = ?
        WHERE id = ?
      `).run(paymentNotes || 'UPI payment verified by owner', params.id);
    } else if (action === 'reject_payment') {
      db.prepare(`
        UPDATE orders
        SET payment_status = 'PAYMENT REJECTED',
            order_status = 'CANCELLED',
            payment_notes = ?
        WHERE id = ?
      `).run(paymentNotes || 'UPI UTR could not be verified', params.id);
    } else if (deliveryStatus) {
      const allowed = ['PAYMENT VERIFICATION PENDING', 'CONFIRMED', 'PROCESSING', 'PACKED', 'SHIPPED', 'OUT FOR DELIVERY', 'DELIVERED', 'CANCELLED'];
      if (!allowed.includes(deliveryStatus)) {
        return NextResponse.json({ error: 'Invalid delivery status.' }, { status: 400 });
      }
      db.prepare('UPDATE orders SET order_status = ?, payment_notes = ? WHERE id = ?').run(
        deliveryStatus,
        paymentNotes,
        params.id
      );
    }
  await db.flush();

    const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(params.id);
    const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(params.id);
    return NextResponse.json({ order: { ...(updated as object), items } });
  } catch (err) {
    console.error('PATCH /api/admin/orders/[id] error:', err);
    return NextResponse.json({ error: 'Failed to update order.' }, { status: 500 });
  }
}
