import React from 'react';

export default function TermsPage() {
  return (
    <div className="container" style={{ padding: '48px 20px 76px', maxWidth: 860 }}>
      <h1 className="font-serif" style={{ fontSize: '2.5rem', color: '#042419', marginBottom: 20 }}>Terms &amp; Conditions</h1>
      <div style={{ background: '#fff', padding: 30, borderRadius: 4, border: '1px solid rgba(212,175,55,0.35)', lineHeight: 1.8, color: '#141917' }}>
        <p style={{ marginBottom: 14 }}><strong>Prepaid UPI Confirmation:</strong> All prices are listed in Indian Rupees (INR). Submitting a UTR reference places an order in <em>PAYMENT VERIFICATION PENDING</em> status; orders become <em>PAID &amp; CONFIRMED</em> only upon owner verification of funds received at 9840607865@apl.</p>
        <p><strong>Product Craftsmanship:</strong> Each product listing accurately states its finish (e.g., 18K/22K gold-plated vermeil, simulated stones, freshwater pearls, or cubic zirconia). Slight artisanal variations are part of handcrafted luxury.</p>
      </div>
    </div>
  );
}
