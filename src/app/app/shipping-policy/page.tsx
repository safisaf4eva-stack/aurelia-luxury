import React from 'react';

export default function ShippingPolicyPage() {
  return (
    <div className="container" style={{ padding: '48px 20px 76px', maxWidth: 860 }}>
      <h1 className="font-serif" style={{ fontSize: '2.5rem', color: '#042419', marginBottom: 20 }}>Shipping Details</h1>
      <div style={{ background: '#fff', padding: 30, borderRadius: 4, border: '1px solid rgba(212,175,55,0.35)', lineHeight: 1.8, color: '#141917' }}>
        <p style={{ marginBottom: 14 }}><strong>Dispatch Timeline:</strong> All confirmed orders (after Prepaid UPI payment verification) are dispatched within 24–48 business hours in tamper-evident, insured velvet packaging.</p>
        <p style={{ marginBottom: 14 }}><strong>Shipping Rates:</strong> Complimentary insured pan-India shipping on orders above ₹2,999. A flat ₹149 insured shipping fee applies to orders below ₹2,999.</p>
        <p><strong>Delivery Window:</strong> Metro cities receive parcels in 2–4 business days; all other serviceable PIN codes across India in 4–6 business days. Track your parcel anytime via our <a href="/track-order" style={{ color: '#042419', fontWeight: 700, textDecoration: 'underline' }}>Order Tracker</a>.</p>
      </div>
    </div>
  );
}
