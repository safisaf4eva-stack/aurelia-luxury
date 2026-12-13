import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const orderId = searchParams.get('orderId')?.trim() || '';
    const contact = searchParams.get('contact')?.trim().toLowerCase() || '';

    if (!orderId) {
      return NextResponse.json({ error: 'Order ID is required.' }, { status: 400 });
    }

    const db = await getDb();
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId) as Record<string, unknown> | undefined;
    if (!order) {
      return NextResponse.json({ error: 'No order found with that Order ID.' }, { status: 404 });
    }

    if (contact) {
      const phone = String(order.customer_phone || '').toLowerCase();
      const email = String(order.customer_email || '').toLowerCase();
      if (!phone.includes(contact) && email !== contact) {
        return NextResponse.json({ error: 'Order ID and phone/email do not match.' }, { status: 403 });
      }
    }

    const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(orderId);
    return NextResponse.json({
      order: {
        id: order.id,
        customer_name: order.customer_name,
        city: order.city,
        state: order.state,
        subtotal_inr: order.subtotal_inr,
        discount_inr: order.discount_inr,
        shipping_inr: order.shipping_inr,
        total_inr: order.total_inr,
        payment_status: order.payment_status,
        order_status: order.order_status,
        utr_number: order.utr_number,
        created_at: order.created_at,
        verified_at: order.verified_at,
        items,
      },
    });
  } catch (err) {
    console.error('GET /api/orders/track error:', err);
    return NextResponse.json({ error: 'Failed to track order.' }, { status: 500 });
  }
}
