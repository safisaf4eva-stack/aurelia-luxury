import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { getDb } from '@/lib/db';

// Verified Payment Gateway Webhook (e.g., Razorpay / Cashfree / UPI Gateway)
// Only marks an order PAID & CONFIRMED when a cryptographically verified HMAC-SHA256 signature matches.
export async function POST(request: NextRequest) {
  try {
    const webhookSecret = process.env.PAYMENT_WEBHOOK_SECRET;
    if (!webhookSecret) {
      return NextResponse.json(
        { error: 'Automated payment gateway webhook is not configured. Manual owner verification is active.' },
        { status: 503 }
      );
    }

    const rawBody = await request.text();
    const signature = request.headers.get('x-aurelia-signature') || request.headers.get('x-razorpay-signature') || '';
    const expected = crypto.createHmac('sha256', webhookSecret).update(rawBody).digest('hex');

    if (!signature || !crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) {
      return NextResponse.json({ error: 'Invalid webhook signature.' }, { status: 401 });
    }

    const payload = JSON.parse(rawBody);
    const orderId = String(payload.order_id || '');
    const status = String(payload.status || '').toUpperCase();
    const utr = String(payload.utr || payload.reference_id || '');

    if (!orderId) {
      return NextResponse.json({ error: 'Missing order_id' }, { status: 400 });
    }

    const db = await getDb();
    if (status === 'PAID' || status === 'CAPTURED') {
      db.prepare(`
        UPDATE orders
        SET payment_status = 'PAID',
            order_status = 'CONFIRMED',
            utr_number = COALESCE(NULLIF(?, ''), utr_number),
            verified_at = datetime('now'),
            payment_notes = 'Verified via signed payment gateway webhook'
        WHERE id = ?
      `).run(utr, orderId);
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error('Webhook error:', err);
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
}
