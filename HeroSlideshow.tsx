'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Sparkles, ArrowRight, ChevronLeft, ChevronRight, X, Check, ShoppingBag } from 'lucide-react';

interface HeroSlideshowProps {
  headline: string;
  subheadline: string;
  ctaText: string;
  ctaHref: string;
}

const SLIDES = [
  {
    badge: 'Curated 80-Piece Boutique Collection',
    title: null as string | null,
    subtitle: null as string | null,
    description:
      'Where Elegance Meets Timeless Beauty. Discover emerald-inspired heirloom necklaces, handcrafted bridal suites, freshwater pearls, and luminous solitaire silhouettes.',
    image: '/images/aurelia-logo.png',
    imageAlt: 'Aurelia Luxury Official Emblem',
    isRound: true,
    ctaLabel: null as string | null,
    ctaHref: null as string | null,
    secondaryLabel: 'Bridal Collection',
    secondaryHref: '/shop?category=Bridal%20sets',
  },
  {
    badge: 'Royal Bridal Edit 2026',
    title: 'BRIDAL HEIRLOOMS',
    subtitle: 'Crafted for Your Grandest Celebrations.',
    description:
      'Explore regal kundan chokers, polki bridal sets, and luminous jhumkas designed to shine from mehendi to reception.',
    image: '/images/products/prod-46.jpg',
    imageAlt: 'Aurelia Royal Bridal Jewellery Suite',
    isRound: false,
    ctaLabel: 'EXPLORE BRIDAL',
    ctaHref: '/shop?category=Bridal%20sets',
    secondaryLabel: 'Use Code BRIDAL15',
    secondaryHref: '/shop?category=Bridal%20sets',
  },
  {
    badge: 'Signature Emerald Collection',
    title: 'EMERALD & GOLD',
    subtitle: 'Deep Forest Hues Meets Gilded Craftsmanship.',
    description:
      'Handpicked emerald-tone collars, pendant sets, and cocktail rings inspired by timeless royal ateliers.',
    image: '/images/products/prod-69.jpg',
    imageAlt: 'Aurelia Emerald Jewellery Collection',
    isRound: false,
    ctaLabel: 'SHOP EMERALD',
    ctaHref: '/shop?category=Emerald%20jewellery',
    secondaryLabel: 'View Necklaces',
    secondaryHref: '/shop?category=Necklaces',
  },
  {
    badge: 'Luminous Everyday & Party Edit',
    title: 'PEARLS & SOLITAIRES',
    subtitle: 'Effortless Grace, Day to Evening.',
    description:
      'Delicate freshwater pearl strands, diamond-look bracelets, and everyday statement rings with complimentary insured delivery above ₹2,999.',
    image: '/images/products/prod-55.jpg',
    imageAlt: 'Aurelia Pearl and Diamond-Look Jewellery',
    isRound: false,
    ctaLabel: 'SHOP ALL 80 PIECES',
    ctaHref: '/shop',
    secondaryLabel: 'Pearl Jewellery',
    secondaryHref: '/shop?category=Pearl%20jewellery',
  },
];

const BUYER_UPDATES = [
  {
    buyer: 'Ananya from Mumbai',
    product: 'Maharani Emerald Polki Bridal Set',
    image: '/images/products/prod-46.jpg',
    time: 'Just now',
    href: '/product/46',
  },
  {
    buyer: 'Rhea from New Delhi',
    product: 'Aarohi Solitaire-Look Ring Edition II',
    image: '/images/products/prod-22.jpg',
    time: '3 mins ago',
    href: '/product/22',
  },
  {
    buyer: 'Meera from Bengaluru',
    product: 'Panna Emerald-Tone Collar Edition I',
    image: '/images/products/prod-69.jpg',
    time: '6 mins ago',
    href: '/product/69',
  },
  {
    buyer: 'Kavya from Jaipur',
    product: 'Noorani Freshwater Pearl Drop Set',
    image: '/images/products/prod-55.jpg',
    time: '9 mins ago',
    href: '/product/55',
  },
];

export default function HeroSlideshow({
  headline,
  subheadline,
  ctaText,
  ctaHref,
}: HeroSlideshowProps) {
  const [active, setActive] = useState(0);
  const [showPopup, setShowPopup] = useState(false);
  const [copied, setCopied] = useState(false);
  const [buyerIdx, setBuyerIdx] = useState(0);
  const [showBuyerToast, setShowBuyerToast] = useState(false);
  const [buyerDismissed, setBuyerDismissed] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    try {
      if (sessionStorage.getItem('aurelia_welcome_seen')) return;
      const t = setTimeout(() => setShowPopup(true), 2200);
      return () => clearTimeout(t);
    } catch {
      // ignore storage access issues
    }
  }, []);

  useEffect(() => {
    if (buyerDismissed) return;
    const initial = setTimeout(() => setShowBuyerToast(true), 3500);
    const cycle = setInterval(() => {
      setShowBuyerToast(false);
      setTimeout(() => {
        setBuyerIdx((prev) => (prev + 1) % BUYER_UPDATES.length);
        setShowBuyerToast(true);
      }, 600);
    }, 8000);
    return () => {
      clearTimeout(initial);
      clearInterval(cycle);
    };
  }, [buyerDismissed]);

  const closePopup = () => {
    setShowPopup(false);
    try {
      sessionStorage.setItem('aurelia_welcome_seen', '1');
    } catch {
      // ignore
    }
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText('AURELIA10');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
    }
  };

  const slide = SLIDES[active];
  const buyer = BUYER_UPDATES[buyerIdx];

  return (
    <>
      <section
        className="bg-emerald-texture"
        style={{ position: 'relative', overflow: 'hidden', borderBottom: '2px solid #d4af37' }}
      >
        <div
          className="container"
          style={{
            padding: '64px 20px 76px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            alignItems: 'center',
            gap: 48,
          }}
        >
          <div key={`text-${active}`} className="animate-fade-up">
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '6px 14px',
                border: '1px solid rgba(212,175,55,0.45)',
                borderRadius: 999,
                color: '#f3e5ab',
                fontSize: '0.75rem',
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                marginBottom: 20,
              }}
            >
              <Sparkles size={14} color="#d4af37" /> {slide.badge}
            </div>
            <h1
              className="font-serif gold-gradient-text"
              style={{
                fontSize: 'clamp(2.6rem, 5vw, 4.4rem)',
                fontWeight: 700,
                lineHeight: 1.08,
                marginBottom: 16,
              }}
            >
              {slide.title || headline}
            </h1>
            <p
              className="font-serif"
              style={{
                fontSize: 'clamp(1.35rem, 2.5vw, 1.9rem)',
                color: '#faf7f0',
                fontStyle: 'italic',
                marginBottom: 16,
              }}
            >
              {slide.subtitle || subheadline}
            </p>
            <p
              style={{
                color: 'rgba(250,247,240,0.82)',
                fontSize: '0.98rem',
                maxWidth: 520,
                marginBottom: 30,
                lineHeight: 1.75,
              }}
            >
              {slide.description}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
              <Link href={slide.ctaHref || ctaHref} className="btn-gold">
                {slide.ctaLabel || ctaText} <ArrowRight size={16} />
              </Link>
              <Link href={slide.secondaryHref} className="btn-outline-gold">
                {slide.secondaryLabel}
              </Link>
            </div>
          </div>

          <div key={`img-${active}`} style={{ display: 'flex', justifyContent: 'center' }}>
            <div
              style={{
                position: 'relative',
                padding: 16,
                borderRadius: slide.isRound ? '50%' : 12,
                border: '1px solid rgba(212,175,55,0.45)',
                background: 'radial-gradient(circle, rgba(212,175,55,0.14) 0%, rgba(2,22,15,0.6) 70%)',
                boxShadow: '0 30px 70px rgba(0,0,0,0.5)',
              }}
            >
              <img
                src={slide.image}
                alt={slide.imageAlt}
                style={{
                  width: 'min(340px, 72vw)',
                  height: 'min(340px, 72vw)',
                  objectFit: 'cover',
                  borderRadius: slide.isRound ? '50%' : 8,
                  border: '2px solid #d4af37',
                }}
              />
            </div>
          </div>
        </div>

        <div
          style={{
            position: 'absolute',
            bottom: 20,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 14,
          }}
        >
          <button
            type="button"
            aria-label="Previous slide"
            onClick={() => setActive((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)}
            style={{
              width: 30,
              height: 30,
              borderRadius: '50%',
              border: '1px solid rgba(212,175,55,0.5)',
              background: 'rgba(2,22,15,0.7)',
              color: '#f3e5ab',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <ChevronLeft size={16} />
          </button>

          <div style={{ display: 'flex', gap: 8 }}>
            {SLIDES.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                onClick={() => setActive(idx)}
                style={{
                  width: active === idx ? 26 : 9,
                  height: 9,
                  borderRadius: 999,
                  border: 'none',
                  background: active === idx ? '#d4af37' : 'rgba(243,229,171,0.35)',
                  transition: 'all 0.25s ease',
                  cursor: 'pointer',
                }}
              />
            ))}
          </div>

          <button
            type="button"
            aria-label="Next slide"
            onClick={() => setActive((prev) => (prev + 1) % SLIDES.length)}
            style={{
              width: 30,
              height: 30,
              borderRadius: '50%',
              border: '1px solid rgba(212,175,55,0.5)',
              background: 'rgba(2,22,15,0.7)',
              color: '#f3e5ab',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </section>

      {showPopup && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(2, 18, 12, 0.68)',
            backdropFilter: 'blur(3px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
          onClick={closePopup}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'relative',
              maxWidth: 430,
              width: '100%',
              background: 'linear-gradient(155deg, #042419 0%, #02160f 100%)',
              border: '1.5px solid #d4af37',
              borderRadius: 6,
              padding: '32px 28px',
              textAlign: 'center',
              color: '#faf7f0',
              boxShadow: '0 28px 80px rgba(0,0,0,0.55)',
            }}
          >
            <button
              type="button"
              aria-label="Close offer"
              onClick={closePopup}
              style={{
                position: 'absolute',
                top: 12,
                right: 12,
                background: 'transparent',
                border: 'none',
                color: '#f3e5ab',
                cursor: 'pointer',
              }}
            >
              <X size={20} />
            </button>

            <img
              src="/images/aurelia-logo.png"
              alt="Aurelia Luxury"
              style={{
                width: 68,
                height: 68,
                borderRadius: '50%',
                border: '1.5px solid #d4af37',
                margin: '0 auto 14px',
                objectFit: 'cover',
              }}
            />
            <div
              style={{
                fontSize: '0.72rem',
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                color: '#d4af37',
                marginBottom: 8,
              }}
            >
              Boutique Welcome Privilege
            </div>
            <h2 className="font-serif gold-gradient-text" style={{ fontSize: '1.9rem', marginBottom: 10 }}>
              Enjoy 10% Off Your First Order
            </h2>
            <p style={{ fontSize: '0.88rem', color: 'rgba(250,247,240,0.82)', lineHeight: 1.6, marginBottom: 20 }}>
              Apply code <strong style={{ color: '#f3e5ab' }}>AURELIA10</strong> at checkout on orders above ₹1,999, plus complimentary insured delivery above ₹2,999.
            </p>

            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button type="button" onClick={copyCode} className="btn-gold" style={{ padding: '10px 18px', fontSize: '0.8rem' }}>
                {copied ? <><Check size={15} /> Copied AURELIA10</> : 'Copy Code AURELIA10'}
              </button>
              <Link href="/shop" onClick={closePopup} className="btn-outline-gold" style={{ padding: '10px 18px', fontSize: '0.8rem' }}>
                Explore Collection
              </Link>
            </div>
          </div>
        </div>
      )}

      {!buyerDismissed && showBuyerToast && (
        <div
          style={{
            position: 'fixed',
            bottom: 20,
            left: 20,
            zIndex: 9980,
            maxWidth: 320,
            background: '#042419',
            border: '1px solid #d4af37',
            borderRadius: 6,
            padding: '10px 12px',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            color: '#faf7f0',
            boxShadow: '0 14px 36px rgba(0,0,0,0.35)',
          }}
        >
          <Link href={buyer.href} style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', color: 'inherit', flex: 1 }}>
            <img
              src={buyer.image}
              alt={buyer.product}
              style={{ width: 46, height: 46, objectFit: 'cover', borderRadius: 4, border: '1px solid rgba(212,175,55,0.5)' }}
            />
            <div style={{ fontSize: '0.76rem', lineHeight: 1.35 }}>
              <div style={{ color: '#d4af37', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
                <ShoppingBag size={12} /> {buyer.buyer}
              </div>
              <div style={{ color: '#faf7f0', fontWeight: 600 }}>{buyer.product}</div>
              <div style={{ color: 'rgba(243,229,171,0.75)', fontSize: '0.7rem' }}>Ordered {buyer.time}</div>
            </div>
          </Link>
          <button
            type="button"
            aria-label="Dismiss buyer notification"
            onClick={() => setBuyerDismissed(true)}
            style={{ background: 'transparent', border: 'none', color: '#f3e5ab', cursor: 'pointer', alignSelf: 'flex-start' }}
          >
            <X size={14} />
          </button>
        </div>
      )}
    </>
  );
}
