import React from 'react';

const FAQS = [
  {
    q: 'How does Prepaid UPI payment verification work?',
    a: 'After placing your order, scan our official Navi QR code or transfer to 9840607865@apl and submit your 12-digit UTR reference number. Your order is saved as PAYMENT VERIFICATION PENDING and is confirmed once the owner verifies the credit.',
  },
  {
    q: 'Which UPI apps are supported?',
    a: 'Google Pay, PhonePe, Paytm, Navi, BHIM, Amazon Pay, and all major bank UPI applications are supported.',
  },
  {
    q: 'Are your pieces solid gold or natural diamonds?',
    a: 'Aurelia Luxury crafts artisanal demi-fine and couture fashion jewellery using 18K/22K gold-plated vermeil, PVD finishes, cultured freshwater pearls, simulated emeralds, and AAA+ cubic zirconia—clearly stated on every product page.',
  },
  {
    q: 'How long does delivery take across India?',
    a: 'Once payment is verified and confirmed, orders ship within 24–48 business hours via insured courier and arrive within 3–6 business days.',
  },
  {
    q: 'Can I contact the owner directly for bridal customization or urgent dispatch?',
    a: 'Yes! Message our WhatsApp Concierge at +91 99411 02781 anytime with your Order ID.',
  },
];

export default function FaqPage() {
  return (
    <div className="container" style={{ padding: '48px 20px 76px', maxWidth: 860 }}>
      <h1 className="font-serif" style={{ fontSize: '2.5rem', color: '#042419', textAlign: 'center', marginBottom: 32 }}>
        Frequently Asked Questions
      </h1>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {FAQS.map((f) => (
          <div key={f.q} style={{ background: '#fff', padding: 24, borderRadius: 4, border: '1px solid rgba(212,175,55,0.35)' }}>
            <h2 className="font-serif" style={{ fontSize: '1.35rem', color: '#042419', marginBottom: 8 }}>{f.q}</h2>
            <p style={{ color: '#5b6560', fontSize: '0.92rem', lineHeight: 1.7 }}>{f.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
