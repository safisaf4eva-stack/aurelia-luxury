import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { requireOwner } from '@/lib/auth';

export async function GET() {
  const auth = await requireOwner();
  if ('error' in auth) return auth.error;

  const db = await getDb();
  const totalProducts = (db.prepare('SELECT COUNT(*) as c FROM products').get() as { c: number }).c;
  const lowStock = db.prepare('SELECT id, name, stock, category FROM products WHERE stock <= 5 ORDER BY stock ASC').all();
  const orderStats = db.prepare(`
    SELECT
      COUNT(*) as total_orders,
      COALESCE(SUM(CASE WHEN payment_status = 'PAID' THEN total_inr ELSE 0 END), 0) as confirmed_revenue_inr,
      COALESCE(SUM(CASE WHEN payment_status = 'PAYMENT VERIFICATION PENDING' THEN total_inr ELSE 0 END), 0) as pending_revenue_inr,
      SUM(CASE WHEN payment_status = 'PAYMENT VERIFICATION PENDING' THEN 1 ELSE 0 END) as pending_verifications,
      SUM(CASE WHEN payment_status = 'PAID' THEN 1 ELSE 0 END) as paid_orders
    FROM orders
  `).get();

  const categoryBreakdown = db.prepare(`
    SELECT category, COUNT(*) as product_count, ROUND(AVG(price_inr)) as avg_price_inr
    FROM products
    GROUP BY category
    ORDER BY product_count DESC
  `).all();

  const inquiries = db.prepare('SELECT * FROM inquiries ORDER BY created_at DESC LIMIT 20').all();

  return NextResponse.json({
    totalProducts,
    lowStock,
    orderStats,
    categoryBreakdown,
    inquiries,
  });
}
