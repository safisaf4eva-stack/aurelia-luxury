import React from 'react';

export default function ReturnPolicyPage() {
  return (
    <div className="container" style={{ padding: '48px 20px 76px', maxWidth: 860 }}>
      <h1 className="font-serif" style={{ fontSize: '2.5rem', color: '#042419', marginBottom: 20 }}>Return Policy</h1>
      <div style={{ background: '#fff', padding: 30, borderRadius: 4, border: '1px solid rgba(212,175,55,0.35)', lineHeight: 1.8, color: '#141917' }}>
        <p style={{ marginBottom: 14 }}><strong>7-Day Transit Damage &amp; Defect Exchange:</strong> If your piece arrives damaged or incorrect, notify us within 48 hours of delivery with an unedited unboxing video via WhatsApp (+91 99411 02781).</p>
        <p style={{ marginBottom: 14 }}><strong>Eligibility:</strong> Items must be unworn, in original velvet keepsake boxes, with all tags intact.</p>
        <p><strong>Hygiene Note:</strong> For hygiene reasons, pierced earrings and custom bridal sets are eligible for exchange only in case of transit damage or manufacturing defect.</p>
      </div>
    </div>
  );
}
