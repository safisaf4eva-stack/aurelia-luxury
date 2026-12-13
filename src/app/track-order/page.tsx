'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Package, Search, CheckCircle, Clock } from 'lucide-react';

interface TrackedOrder {
  id: string;
  customer_name: string;
  city: string;
  state: string;
  total_inr: number;
  payment_status: string;
  order_status: string;
  utr_number: string;
  created_at: string;
  verified_at: string | null;
  items: Array<{ product_name: string; product_image: string; quantity: number; unit_price_inr: number }>;
}

function TrackContent() {
  const sp = useSearchParams();
  const [orderId, setOrderId] = useState(sp.get('orderId') || '');
  const [contact, setContact] = useState('');
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const lookup = async (idToFetch: string, contactToFetch: string) => {
    if (!idToFetch.trim()) return;
    setLoading(true);
    setError('');
    setOrder(null);
    const qs = new URLSearchParams({ orderId: idToFetch.trim() });
    if (contactToFetch.trim()) qs.set('contact', contactToFetch.trim());

    const res = await fetch(`/api/orders/track?${qs.toString()}`);
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || 'Order not found.');
    } else {
      setOrder(data.order);
    }
  };

  useEffect(() => {
    const initial = sp.get('orderId');
    if (initial) lookup(initial, '');
  }, [sp]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    lookup(orderId, contact);
  };

  return (
    <div className="container" style={{ padding: '48px 20px 76px', maxWidth: 820 }}>
      <div style={{ textAlign: 'center', marginBottom: 34 }}>
        <Package size={30} color="#d4af37" style={{ margin: '0 auto 10px' }} />
        <h1 className="font-serif" style={{ fontSize: '2.5rem', color: '#042419' }}>Track Your Order</h1>
        <p style={{ color: '#5b6560' }}>Enter your Aurelia Order ID to check UPI payment verification and dispatch status.</p>
      </div>

      <form onSubmit={handleSubmit} style={{ background: '#fff', padding: 24, borderRadius: 4, border: '1px solid rgba(212,175,55,0.38)', display: 'grid', gap: 12, marginBottom: 28 }}>
        <div className="grid-2" style={{ gap: 12 }}>
          <input required placeholder="Order ID (e.g. AUR-20261213-1234)" value={orderId} onChange={(e) => setOrderId(e.target.value)} style={fieldStyle} />
          <input placeholder="Phone or Email (optional verification)" value={contact} onChange={(e) => setContact(e.target.value)} style={fieldStyle} />
        </div>
        <button type="submit" disabled={loading} className="btn-gold">
          <Search size={16} /> {loading ? 'Checking...' : 'Track Order'}
        </button>
      </form>

      {error && (
        <div style={{ background: '#fdecec', color: '#9a3b3b', padding: 14, borderRadius: 4, marginBottom: 20 }}>
          {error}
        </div>
      )}

      {order && (
        <div style={{ background: '#fff', padding: 28, borderRadius: 4, border: '1.5px solid #d4af37' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, borderBottom: '1px solid #eee', paddingBottom: 14, marginBottom: 18 }}>
            <div>
              <div style={{ fontSize: '0.78rem', color: '#5b6560' }}>Order ID</div>
              <div style={{ fontSize: '1.3rem', fontWeight: 700, color: '#042419' }}>{order.id}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.78rem', color: '#5b6560' }}>Payment Verification</div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700, color: order.payment_status === 'PAID' ? '#0b4b36' : '#b68f22' }}>
                {order.payment_status === 'PAID' ? <CheckCircle size={16} /> : <Clock size={16} />}
                {order.payment_status}
              </div>
            </div>
          </div>

          <div style={{ background: '#042419', color: '#f3e5ab', padding: '14px 18px', borderRadius: 4, marginBottom: 18, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
            <span>Current Delivery Stage: <strong>{order.order_status}</strong></span>
            <span>Destination: {order.city}, {order.state}</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
            {order.items.map((it, idx) => (
              <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 10, background: '#faf7f0', borderRadius: 3 }}>
                <img src={it.product_image} alt={it.product_name} style={{ width: 52, height: 52, objectFit: 'cover', borderRadius: 3 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, color: '#042419' }}>{it.product_name}</div>
                  <div style={{ fontSize: '0.8rem', color: '#5b6560' }}>Qty: {it.quantity}</div>
                </div>
                <div style={{ fontWeight: 700 }}>₹{(it.unit_price_inr * it.quantity).toLocaleString('en-IN')}</div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.1rem', color: '#042419', borderTop: '1px solid #eee', paddingTop: 12 }}>
            <span>Total Paid (INR)</span>
            <span>₹{order.total_inr.toLocaleString('en-IN')}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<div className="container" style={{ padding: 60, textAlign: 'center' }}>Loading Order Tracker...</div>}>
      <TrackContent />
    </Suspense>
  );
}

const fieldStyle: React.CSSProperties = {
  width: '100%',
  padding: '11px 14px',
  border: '1px solid rgba(212,175,55,0.45)',
  borderRadius: 2,
  fontSize: '0.9rem',
};
