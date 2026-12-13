'use client';

import React from 'react';
import { MessageCircle } from 'lucide-react';

export default function WhatsAppFloat() {
  return (
    <a
      href="https://wa.me/919941102781?text=Hello%20Aurelia%20Luxury%2C%20I%20would%20like%20assistance%20with%20a%20jewellery%20order."
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp with Aurelia Luxury"
      style={{
        position: 'fixed',
        bottom: 24,
        right: 24,
        zIndex: 60,
        background: 'linear-gradient(135deg, #128C7E 0%, #075E54 100%)',
        color: '#ffffff',
        border: '1.5px solid #d4af37',
        borderRadius: '999px',
        padding: '12px 18px',
        display: 'flex',
        alignItems: 'center',
        gap: 9,
        boxShadow: '0 10px 28px rgba(2,22,15,0.35)',
        fontSize: '0.84rem',
        fontWeight: 600,
        letterSpacing: '0.04em',
      }}
    >
      <MessageCircle size={20} color="#f3e5ab" />
      <span>WhatsApp Concierge</span>
    </a>
  );
}
