import React from 'react';

export default function PrivacyPolicyPage() {
  return (
    <div className="container" style={{ padding: '48px 20px 76px', maxWidth: 860 }}>
      <h1 className="font-serif" style={{ fontSize: '2.5rem', color: '#042419', marginBottom: 20 }}>Privacy Policy</h1>
      <div style={{ background: '#fff', padding: 30, borderRadius: 4, border: '1px solid rgba(212,175,55,0.35)', lineHeight: 1.8, color: '#141917' }}>
        <p style={{ marginBottom: 14 }}><strong>Information We Collect:</strong> We collect only the delivery name, phone number, email address, shipping address, and UPI transaction reference (UTR) required to verify payments and deliver your order.</p>
        <p><strong>Data Protection:</strong> Aurelia Luxury never sells or shares your personal details with third-party marketers. Admin access is strictly protected by encrypted owner authentication.</p>
      </div>
    </div>
  );
}
