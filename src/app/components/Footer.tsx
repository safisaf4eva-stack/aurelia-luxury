import React from 'react';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-emerald-texture" style={{ color: '#faf7f0', borderTop: '2px solid #d4af37', marginTop: 64 }}>
      <div className="container" style={{ padding: '60px 20px 36px' }}>
        <div className="grid-4" style={{ gap: 36 }}>
          {/* Brand Column with Official Logo */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
              <img
                src="/images/aurelia-logo.png"
                alt="Aurelia Luxury Logo"
                style={{ width: 56, height: 56, borderRadius: '50%', border: '1.5px solid #d4af37', objectFit: 'cover' }}
              />
              <div>
                <h3 className="font-serif gold-gradient-text" style={{ fontSize: '1.4rem', fontWeight: 700, letterSpacing: '0.12em' }}>
                  AURELIA LUXURY
                </h3>
                <p style={{ fontSize: '0.72rem', color: '#f3e5ab', letterSpacing: '0.08em' }}>
                  Where Elegance Meets Timeless Beauty.
                </p>
              </div>
            </div>
            <p style={{ fontSize: '0.86rem', color: 'rgba(250,247,240,0.78)', lineHeight: 1.7 }}>
              An exclusive Indian luxury jewellery house crafting emerald-cut, kundan-inspired, freshwater pearl, and demi-fine vermeil heirloom pieces.
            </p>
          </div>

          {/* Collections */}
          <div>
            <h4 className="font-serif" style={{ color: '#d4af37', fontSize: '1.15rem', marginBottom: 14, letterSpacing: '0.08em' }}>
              COLLECTIONS
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.86rem', color: 'rgba(250,247,240,0.82)' }}>
              <li><Link href="/shop?category=Necklaces">Necklaces &amp; Haars</Link></li>
              <li><Link href="/shop?category=Bridal%20sets">Bridal Collection</Link></li>
              <li><Link href="/shop?category=Emerald%20jewellery">Emerald Jewellery</Link></li>
              <li><Link href="/shop?category=Pearl%20jewellery">Pearl Jewellery</Link></li>
              <li><Link href="/shop?category=Jhumkas">Heritage Jhumkas</Link></li>
              <li><Link href="/shop?category=Diamond-look%20jewellery">Diamond-Look Solitaires</Link></li>
            </ul>
          </div>

          {/* Client Care & Policies */}
          <div>
            <h4 className="font-serif" style={{ color: '#d4af37', fontSize: '1.15rem', marginBottom: 14, letterSpacing: '0.08em' }}>
              CLIENT CARE &amp; POLICIES
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.86rem', color: 'rgba(250,247,240,0.82)' }}>
              <li><Link href="/track-order">Track Your Order</Link></li>
              <li><Link href="/shipping-policy">Shipping Details</Link></li>
              <li><Link href="/return-policy">Return Policy</Link></li>
              <li><Link href="/refund-policy">Refund Policy</Link></li>
              <li><Link href="/privacy-policy">Privacy Policy</Link></li>
              <li><Link href="/terms">Terms &amp; Conditions</Link></li>
              <li><Link href="/faq">Frequently Asked Questions</Link></li>
            </ul>
          </div>

          {/* Concierge & Prepaid UPI */}
          <div>
            <h4 className="font-serif" style={{ color: '#d4af37', fontSize: '1.15rem', marginBottom: 14, letterSpacing: '0.08em' }}>
              BOUTIQUE CONCIERGE
            </h4>
            <div style={{ fontSize: '0.86rem', color: 'rgba(250,247,240,0.82)', display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div>
                <strong style={{ color: '#f3e5ab' }}>WhatsApp Concierge:</strong><br />
                <a href="https://wa.me/919941102781" target="_blank" rel="noopener noreferrer" style={{ color: '#d4af37', textDecoration: 'underline' }}>
                  +91 99411 02781
                </a>
              </div>
              <div>
                <strong style={{ color: '#f3e5ab' }}>Official Prepaid UPI ID:</strong><br />
                <span style={{ color: '#d4af37', fontWeight: 600 }}>9840607865@apl</span>
              </div>
              <div>
                <Link href="/contact" className="btn-outline-gold" style={{ marginTop: 6, padding: '8px 16px', fontSize: '0.75rem' }}>
                  Contact Boutique
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div style={{
          borderTop: '1px solid rgba(212,175,55,0.22)',
          marginTop: 40,
          paddingTop: 22,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
          fontSize: '0.78rem',
          color: 'rgba(250,247,240,0.65)',
        }}>
          <div>© {new Date().getFullYear()} AURELIA LUXURY. All rights reserved.</div>
          <div>Accepted Prepaid UPI: Google Pay • PhonePe • Paytm • Navi • BHIM</div>
        </div>
      </div>
    </footer>
  );
}
