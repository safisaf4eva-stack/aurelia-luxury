import React from 'react';

export default function RefundPolicyPage() {
  return (
    <div className="container" style={{ padding: '48px 20px 76px', maxWidth: 860 }}>
      <h1 className="font-serif" style={{ fontSize: '2.5rem', color: '#042419', marginBottom: 20 }}>Refund Policy</h1>
      <div style={{ background: '#fff', padding: 30, borderRadius: 4, border: '1px solid rgba(212,175,55,0.35)', lineHeight: 1.8, color: '#141917' }}>
        <p style={{ marginBottom: 14 }}><strong>Approved Refunds:</strong> Once a returned item passes quality inspection, or if a verified Prepaid UPI order cannot be fulfilled, refunds are initiated within 3–5 business days directly to your original UPI ID / bank account.</p>
        <p><strong>Unverified Payments:</strong> If a UTR claim is rejected or duplicated, no order is dispatched and our concierge assists immediately via +91 99411 02781.</p>
      </div>
    </div>
  );
}
