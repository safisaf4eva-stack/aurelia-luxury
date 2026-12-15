import { NextRequest, NextResponse } from 'next/server';
import { getDb, ProductRow } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      customer_name,
      customer_phone,
      customer_email,
      shipping_address,
      city,
      state,
      pincode,
      items,
      discount_code,
    } = body;

    if (
      !customer_name?.trim() ||
      !customer_phone?.trim() ||
      !customer_email?.trim() ||
      !shipping_address?.trim() ||
      !city?.trim() ||
      !state?.trim() ||
      !pincode?.trim()
    ) {
      return NextResponse.json({ error: 'All delivery fields are required.' }, { status: 400 });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: 'Your cart is empty.' }, { status: 400 });
    }

    const db = await getDb();
    let subtotal = 0;
    const verifiedItems: Array<{
      product_id: number;
      product_name: string;
      product_image: string;
      unit_price_inr: number;
      quantity: number;
    }> = [];

    for (const item of items) {
      const qty = Math.max(1, Math.min(20, Math.floor(Number(item.quantity || 1))));
      const prod = db
        .prepare('SELECT * FROM products WHERE id = ?')
        .get(Number(item.product_id)) as ProductRow | undefined;
      if (!prod) {
        return NextResponse.json({ error: `Product #${item.product_id} not found.` }, { status: 404 });
      }
      if (prod.stock < qty) {
        return NextResponse.json(
          { error: `Insufficient stock for ${prod.name} (available: ${prod.stock}).` },
          { status: 400 }
        );
      }
      subtotal += prod.price_inr * qty;
      verifiedItems.push({
        product_id: prod.id,
        product_name: prod.name,
        product_image: prod.image_url,
        unit_price_inr: prod.price_inr,
        quantity: qty,
      });
    }

    let discountInr = 0;
    let appliedCode: string | null = null;
    if (discount_code?.trim()) {
      const codeUpper = String(discount_code).trim().toUpperCase();
      const disc = db
        .prepare('SELECT * FROM discount_codes WHERE code = ? AND active = 1')
        .get(codeUpper) as { code: string; type: string; value: number; min_order_inr: number } | undefined;
      if (disc && subtotal >= disc.min_order_inr) {
        appliedCode = disc.code;
        discountInr =
          disc.type === 'percent' ? Math.round((subtotal * disc.value) / 100) : Math.min(disc.value, subtotal);
      }
    }

    const afterDiscount = Math.max(0, subtotal - discountInr);
    const shippingInr = afterDiscount >= 2999 ? 0 : 149;
    const totalInr = afterDiscount + shippingInr;

    const now = new Date();
    const ymd = now.toISOString().slice(0, 10).replace(/-/g, '');
    const rand = Math.floor(1000 + Math.random() * 9000);
    const orderId = `AUR-${ymd}-${rand}`;

    const tx = db.transaction(() => {
      db.prepare(`
        INSERT INTO orders (
          id, customer_name, customer_phone, customer_email,
          shipping_address, city, state, pincode,
          subtotal_inr, discount_code, discount_inr, shipping_inr, total_inr,
          payment_method, payment_status, order_status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PREPAID_UPI', 'PAYMENT VERIFICATION PENDING', 'PAYMENT VERIFICATION PENDING')
      `).run(
        orderId,
        customer_name.trim(),
        customer_phone.trim(),
        customer_email.trim(),
        shipping_address.trim(),
        city.trim(),
        state.trim(),
        pincode.trim(),
        subtotal,
        appliedCode,
        discountInr,
        shippingInr,
        totalInr
      );

      const insertItem = db.prepare(`
        INSERT INTO order_items (order_id, product_id, product_name, product_image, unit_price_inr, quantity)
        VALUES (?, ?, ?, ?, ?, ?)
      `);
      for (const vi of verifiedItems) {
        insertItem.run(orderId, vi.product_id, vi.product_name, vi.product_image, vi.unit_price_inr, vi.quantity);
      }
    });
    tx();
    await db.flush();

    const upiNote = encodeURIComponent(`Order ${orderId}`);
    const upiIntentUrl = `upi://pay?pa=9840607865@apl&pn=AURELIA%20LUXURY&am=${totalInr.toFixed(2)}&cu=INR&tn=${upiNote}`;

    return NextResponse.json({
      order: {
        id: orderId,
        customer_name: customer_name.trim(),
        customer_phone: customer_phone.trim(),
        customer_email: customer_email.trim(),
        shipping_address: `${shipping_address.trim()}, ${city.trim()}, ${state.trim()} - ${pincode.trim()}`,
        subtotal_inr: subtotal,
        discount_code: appliedCode,
        discount_inr: discountInr,
        shipping_inr: shippingInr,
        total_inr: totalInr,
        payment_status: 'PAYMENT VERIFICATION PENDING',
        order_status: 'PAYMENT VERIFICATION PENDING',
        items: verifiedItems,
        upi_id: '9840607865@apl',
        upi_intent_url: upiIntentUrl,
      },
    }, { status: 201 });
  } catch (err) {
    console.error('POST /api/orders error:', err);
    return NextResponse.json({ error: 'Failed to create order.' }, { status: 500 });
  }
}
