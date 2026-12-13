'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, Heart, ShoppingBag, Menu, X, Package } from 'lucide-react';
import { useStore } from '@/context/StoreContext';

const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Shop All', href: '/shop' },
  { label: 'Necklaces', href: '/shop?category=Necklaces' },
  { label: 'Earrings', href: '/shop?category=Earrings' },
  { label: 'Rings', href: '/shop?category=Rings' },
  { label: 'Bracelets', href: '/shop?category=Bracelets' },
  { label: 'Bangles', href: '/shop?category=Bangles' },
  { label: 'Bridal Collection', href: '/shop?category=Bridal%20sets' },
  { label: 'New Arrivals', href: '/shop?tag=new-arrival' },
  { label: 'Best Sellers', href: '/shop?tag=best-seller' },
  { label: 'Contact', href: '/contact' },
];

export default function Navbar() {
  const { cartCount, wishlist, setCartOpen } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchOpen(false);
    router.push(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <header style={{ position: 'sticky', top: 0, zIndex: 50, backgroundColor: '#02160f', borderBottom: '1px solid rgba(212,175,55,0.35)' }}>
      {/* Announcement Strip */}
      <div style={{
        backgroundColor: '#042419',
        color: '#f3e5ab',
        fontSize: '0.75rem',
        letterSpacing: '0.1em',
        textAlign: 'center',
        padding: '7px 16px',
        borderBottom: '1px solid rgba(212,175,55,0.2)',
        textTransform: 'uppercase',
      }}>
        Complimentary Insured Delivery Above ₹2,999 &nbsp;•&nbsp; Use Code <strong style={{ color: '#d4af37' }}>AURELIA10</strong> for 10% Off &nbsp;•&nbsp; Prepaid UPI Verified Boutique
      </div>

      {/* Main Header Row */}
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 20px', gap: 16 }}>
        <button
          aria-label="Open menu"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="mobile-menu-btn"
          style={{
            display: 'none',
            background: 'transparent',
            border: '1px solid rgba(212,175,55,0.4)',
            color: '#f3e5ab',
            padding: '7px',
            borderRadius: 4,
          }}
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        {/* Official Aurelia Luxury Logo */}
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <img
            src="/images/aurelia-logo.png"
            alt="Aurelia Luxury Official Logo"
            style={{
              width: 52,
              height: 52,
              objectFit: 'cover',
              borderRadius: '50%',
              border: '1.5px solid #d4af37',
              boxShadow: '0 0 18px rgba(212,175,55,0.25)',
            }}
          />
          <div>
            <div className="font-serif gold-gradient-text" style={{ fontSize: '1.45rem', fontWeight: 700, letterSpacing: '0.14em', lineHeight: 1.1 }}>
              AURELIA LUXURY
            </div>
            <div style={{ fontSize: '0.65rem', color: '#f3e5ab', letterSpacing: '0.16em', textTransform: 'uppercase', opacity: 0.85 }}>
              Where Elegance Meets Timeless Beauty
            </div>
          </div>
        </Link>

        {/* Right Icons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, color: '#f3e5ab' }}>
          <button
            onClick={() => setSearchOpen(!searchOpen)}
            aria-label="Search jewellery"
            style={{ background: 'transparent', border: 'none', color: '#f3e5ab', display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.8rem' }}
          >
            <Search size={19} color="#d4af37" />
            <span className="hide-sm">Search</span>
          </button>

          <Link href="/track-order" style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.8rem', color: '#f3e5ab' }}>
            <Package size={19} color="#d4af37" />
            <span className="hide-sm">Track Order</span>
          </Link>

          <Link href="/wishlist" style={{ position: 'relative', display: 'flex', alignItems: 'center', color: '#f3e5ab' }} aria-label="Wishlist">
            <Heart size={20} color="#d4af37" />
            {wishlist.length > 0 && (
              <span style={{
                position: 'absolute', top: -7, right: -8,
                background: '#d4af37', color: '#02160f',
                fontSize: '0.65rem', fontWeight: 700, borderRadius: '50%',
                width: 17, height: 17, display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {wishlist.length}
              </span>
            )}
          </Link>

          <button
            onClick={() => setCartOpen(true)}
            aria-label="Open shopping cart"
            style={{
              position: 'relative',
              background: 'rgba(212,175,55,0.12)',
              border: '1px solid rgba(212,175,55,0.45)',
              color: '#f3e5ab',
              padding: '7px 12px',
              borderRadius: 4,
              display: 'flex',
              alignItems: 'center',
              gap: 7,
              fontSize: '0.8rem',
              fontWeight: 600,
            }}
          >
            <ShoppingBag size={18} color="#d4af37" />
            <span>Bag ({cartCount})</span>
          </button>
        </div>
      </div>

      {/* Desktop Navigation Links */}
      <nav className="desktop-nav" style={{ borderTop: '1px solid rgba(212,175,55,0.16)', backgroundColor: '#031c13' }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: 22, padding: '10px 20px' }}>
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              style={{
                color: '#faf7f0',
                fontSize: '0.78rem',
                fontWeight: 500,
                letterSpacing: '0.09em',
                textTransform: 'uppercase',
                transition: 'color 0.2s',
              }}
            >
              {link.label}
            </Link>
          ))}
        </div>
      </nav>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div style={{ backgroundColor: '#042419', borderTop: '1px solid rgba(212,175,55,0.25)', padding: '14px 20px' }}>
          <form onSubmit={handleSearch} className="container" style={{ display: 'flex', gap: 10, maxWidth: 680 }}>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search necklaces, jhumkas, emerald rings, bridal sets..."
              style={{
                flex: 1,
                padding: '11px 16px',
                background: '#02160f',
                border: '1px solid rgba(212,175,55,0.45)',
                color: '#faf7f0',
                borderRadius: 2,
                fontSize: '0.9rem',
                outline: 'none',
              }}
            />
            <button type="submit" className="btn-gold">Search</button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div style={{
          backgroundColor: '#02160f',
          borderTop: '1px solid rgba(212,175,55,0.25)',
          padding: '16px 20px',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}>
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              style={{
                color: '#f3e5ab',
                fontSize: '0.9rem',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                padding: '6px 0',
                borderBottom: '1px solid rgba(212,175,55,0.1)',
              }}
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}

      <style jsx>{`
        @media (max-width: 960px) {
          .desktop-nav { display: none !important; }
          .mobile-menu-btn { display: inline-flex !important; }
          .hide-sm { display: none !important; }
        }
      `}</style>
    </header>
  );
}
