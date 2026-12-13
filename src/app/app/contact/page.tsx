'use client';

import React, { useState } from 'react';
import { MessageCircle, Mail, ShieldCheck } from 'lucide-react';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: 'Jewellery Inquiry', message: '' });
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setSent(true);
      setForm({ name: '', email: '', phone: '', subject: 'Jewellery Inquiry', message: '' });
    } else {
      const d = await res.json();
      setError(d.error || 'Could not send message.');
    }
  };

  return (
    <div className="container" style={{ padding: '48px 20px 76px' }}>
      <div style={{ textAlign: 'center', marginBottom: 40 }}>
        <div style={{ color: '#b68f22', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', marginBottom: 6 }}>
          PRIVATE CONCIERGE
        </div>
        <h1 className="font-serif" style={{ fontSize: '2.6rem', color: '#042419' }}>Contact Aurelia Luxury</h1>
        <p style={{ color: '#5b6560' }}>Bespoke bridal styling, order assistance, and prepaid UPI verification support.</p>
      </div>

      <div className="grid-2" style={{ gap: 36, alignItems: 'start' }}>
        <div style={{ background: '#042419', color: '#faf7f0', padding: 32, borderRadius: 4, border: '1.5px solid #d4af37' }}>
          <h2 className="font-serif gold-gradient-text" style={{ fontSize: '1.8rem', marginBottom: 14 }}>Direct Boutique Channels</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18, fontSize: '0.92rem' }}>
            <div>
              <div style={{ color: '#d4af37', fontWeight: 700, marginBottom: 4 }}>WhatsApp Concierge</div>
              <a href="https://wa.me/919941102781" target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: '#f3e5ab', textDecoration: 'underline' }}>
                <MessageCircle size={17} /> +91 99411 02781 (Chat Instantly)
              </a>
            </div>
            <div>
              <div style={{ color: '#d4af37', fontWeight: 700, marginBottom: 4 }}>Official Prepaid UPI ID</div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <ShieldCheck size={17} color="#d4af37" /> 9840607865@apl
              </div>
            </div>
            <div>
              <div style={{ color: '#d4af37', fontWeight: 700, marginBottom: 4 }}>Boutique Hours</div>
              <div>Monday – Saturday: 10:00 AM – 8:00 PM IST</div>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ background: '#fff', padding: 30, borderRadius: 4, border: '1px solid rgba(212,175,55,0.35)', display: 'grid', gap: 14 }}>
          <h2 className="font-serif" style={{ fontSize: '1.7rem', color: '#042419' }}>Send Us a Message</h2>
          {sent && <div style={{ background: '#e5f5ec', color: '#0b4b36', padding: 12, borderRadius: 3 }}>Thank you! Our concierge has received your inquiry.</div>}
          {error && <div style={{ background: '#fdecec', color: '#9a3b3b', padding: 12, borderRadius: 3 }}>{error}</div>}
          <input required placeholder="Your Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} style={inp} />
          <input required type="email" placeholder="Email Address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} style={inp} />
          <input placeholder="Phone / WhatsApp Number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} style={inp} />
          <input placeholder="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} style={inp} />
          <textarea required rows={4} placeholder="How may we assist you?" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} style={inp} />
          <button type="submit" className="btn-gold"><Mail size={16} /> Submit Inquiry</button>
        </form>
      </div>
    </div>
  );
}

const inp: React.CSSProperties = {
  width: '100%', padding: '11px 14px', border: '1px solid rgba(212,175,55,0.45)', borderRadius: 2, fontSize: '0.9rem',
};
