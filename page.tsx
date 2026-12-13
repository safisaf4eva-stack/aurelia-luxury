import React from 'react';
import Link from 'next/link';
import { Sparkles, ShieldCheck, Truck, MessageCircle, Star, ArrowRight } from 'lucide-react';
import { getDb, formatProduct, ProductRow } from '@/lib/db';
import ProductCard from '@/components/ProductCard';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const db = await getDb();
  const heroBanner = db.prepare("SELECT * FROM banners WHERE slot = 'hero'").get() as
    | { headline: string; subheadline: string; cta_text: string; cta_href: string }
    | undefined;
  const collections = db.prepare('SELECT * FROM collections ORDER BY sort_order ASC, id ASC').all() as Array<{
    id: number;
    slug: string;
    name: string;
    subtitle: string;
    description: string;
    image_url: string;
  }>;

  const bestSellers = (db.prepare('SELECT * FROM products WHERE is_best_seller = 1 ORDER BY id ASC LIMIT 8').all() as ProductRow[]).map(formatProduct);
  const newArrivals = (db.prepare('SELECT * FROM products WHERE is_new_arrival = 1 ORDER BY id DESC LIMIT 8').all() as ProductRow[]).map(formatProduct);
  const trending = (db.prepare('SELECT * FROM products WHERE is_trending = 1 ORDER BY id ASC LIMIT 4').all() as ProductRow[]).map(formatProduct);
  const exclusive = (db.prepare('SELECT * FROM products WHERE is_exclusive = 1 ORDER BY id ASC LIMIT 4').all() as ProductRow[]).map(formatProduct);
  const gallery = (db.prepare('SELECT id, name, image_url FROM products ORDER BY id DESC LIMIT 6').all() as Array<{ id: number; name: string; image_url: string }>);

  return (
    <div>
      {/* 1. HERO BANNER */}
      <section className="bg-emerald-texture" style={{ position: 'relative', overflow: 'hidden', borderBottom: '2px solid #d4af37' }}>
        <div className="container" style={{ padding: '72px 20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', alignItems: 'center', gap: 48 }}>
          <div className="animate-fade-up">
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 14px', border: '1px solid rgba(212,175,55,0.45)', borderRadius: 999, color: '#f3e5ab', fontSize: '0.75rem', letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: 20 }}>
              <Sparkles size={14} color="#d4af37" /> Curated 80-Piece Boutique Collection
            </div>
            <h1 className="font-serif gold-gradient-text" style={{ fontSize: 'clamp(2.6rem, 5vw, 4.4rem)', fontWeight: 700, lineHeight: 1.08, marginBottom: 16 }}>
              {heroBanner?.headline || 'AURELIA LUXURY'}
            </h1>
            <p className="font-serif" style={{ fontSize: 'clamp(1.35rem, 2.5vw, 1.9rem)', color: '#faf7f0', fontStyle: 'italic', marginBottom: 16 }}>
              {heroBanner?.subheadline || 'Elegance Is an Art. Wear It Beautifully.'}
            </p>
            <p style={{ color: 'rgba(250,247,240,0.82)', fontSize: '0.98rem', maxWidth: 520, marginBottom: 30, lineHeight: 1.75 }}>
              Where Elegance Meets Timeless Beauty. Discover emerald-inspired heirloom necklaces, handcrafted bridal suites, freshwater pearls, and luminous solitaire silhouettes.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
              <Link href={heroBanner?.cta_href || '/shop'} className="btn-gold">
                {heroBanner?.cta_text || 'SHOP NOW'} <ArrowRight size={16} />
              </Link>
              <Link href="/shop?category=Bridal%20sets" className="btn-outline-gold">
                Bridal Collection
              </Link>
            </div>
          </div>

          {/* Official Logo Showcase */}
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <div style={{
              position: 'relative',
              padding: 18,
              borderRadius: '50%',
              border: '1px solid rgba(212,175,55,0.45)',
              background: 'radial-gradient(circle, rgba(212,175,55,0.14) 0%, rgba(2,22,15,0.6) 70%)',
              boxShadow: '0 30px 70px rgba(0,0,0,0.5)',
            }}>
              <img
                src="/images/aurelia-logo.png"
                alt="Aurelia Luxury Official Emblem"
                style={{
                  width: 'min(340px, 72vw)',
                  height: 'min(340px, 72vw)',
                  objectFit: 'cover',
                  borderRadius: '50%',
                  border: '2px solid #d4af37',
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Trust Strip */}
      <section style={{ background: '#042419', borderBottom: '1px solid rgba(212,175,55,0.25)', padding: '18px 0' }}>
        <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 18, color: '#f3e5ab', fontSize: '0.84rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ShieldCheck size={20} color="#d4af37" />
            <span>Owner-Verified Prepaid UPI Security</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Truck size={20} color="#d4af37" />
            <span>Complimentary Insured Delivery &gt; ₹2,999</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Sparkles size={20} color="#d4af37" />
            <span>80 Unique Handpicked Jewellery Pieces</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <MessageCircle size={20} color="#d4af37" />
            <span>Dedicated WhatsApp Bridal Concierge</span>
          </div>
        </div>
      </section>

      {/* 2. FEATURED COLLECTIONS */}
      <section className="section-pad">
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 42 }}>
            <div style={{ color: '#b68f22', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', marginBottom: 8 }}>
              CURATED ATELIERS
            </div>
            <h2 className="font-serif" style={{ fontSize: '2.4rem', color: '#042419' }}>Featured Collections</h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 20 }}>
            {collections.map((col) => (
              <Link
                key={col.slug}
                href={`/shop?collection=${col.slug}`}
                className="luxury-card"
                style={{ position: 'relative', display: 'block', aspectRatio: '3 / 4' }}
              >
                <img src={col.image_url} alt={col.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(to top, rgba(2,22,15,0.92) 0%, rgba(2,22,15,0.35) 55%, transparent 100%)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'flex-end',
                  padding: 20,
                  color: '#faf7f0',
                }}>
                  <span style={{ fontSize: '0.68rem', color: '#d4af37', letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: 4 }}>
                    Collection
                  </span>
                  <h3 className="font-serif" style={{ fontSize: '1.35rem', color: '#f3e5ab', marginBottom: 4 }}>{col.name}</h3>
                  <p style={{ fontSize: '0.78rem', color: 'rgba(250,247,240,0.8)' }}>{col.subtitle}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. BEST SELLERS */}
      <section className="section-pad" style={{ background: '#f2ece0', borderTop: '1px solid rgba(212,175,55,0.2)', borderBottom: '1px solid rgba(212,175,55,0.2)' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 34, flexWrap: 'wrap', gap: 14 }}>
            <div>
              <div style={{ color: '#b68f22', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', marginBottom: 6 }}>
                MOST ADORED
              </div>
              <h2 className="font-serif" style={{ fontSize: '2.3rem', color: '#042419' }}>Best Sellers</h2>
            </div>
            <Link href="/shop?tag=best-seller" className="btn-outline-gold" style={{ color: '#042419', borderColor: '#042419' }}>
              View All Best Sellers
            </Link>
          </div>
          <div className="grid-4">
            {bestSellers.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. NEW ARRIVALS */}
      <section className="section-pad">
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 34, flexWrap: 'wrap', gap: 14 }}>
            <div>
              <div style={{ color: '#b68f22', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', marginBottom: 6 }}>
                FRESH FROM THE STUDIO
              </div>
              <h2 className="font-serif" style={{ fontSize: '2.3rem', color: '#042419' }}>New Arrivals</h2>
            </div>
            <Link href="/shop?tag=new-arrival" className="btn-outline-gold" style={{ color: '#042419', borderColor: '#042419' }}>
              Explore New Arrivals
            </Link>
          </div>
          <div className="grid-4">
            {newArrivals.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* 5. TRENDING JEWELLERY & 6. EXCLUSIVE COLLECTIONS */}
      <section className="section-pad bg-emerald-texture" style={{ color: '#faf7f0' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 40 }}>
            <div style={{ color: '#d4af37', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', marginBottom: 8 }}>
              BOUTIQUE SPOTLIGHT
            </div>
            <h2 className="font-serif gold-gradient-text" style={{ fontSize: '2.4rem' }}>Trending Jewellery</h2>
          </div>
          <div className="grid-4" style={{ marginBottom: 68 }}>
            {trending.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>

          <div style={{ textAlign: 'center', marginBottom: 40 }}>
            <div style={{ color: '#d4af37', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', marginBottom: 8 }}>
              LIMITED ATELIER VAULT
            </div>
            <h2 className="font-serif gold-gradient-text" style={{ fontSize: '2.4rem' }}>Exclusive Collections</h2>
          </div>
          <div className="grid-4">
            {exclusive.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* 7. INSTAGRAM GALLERY */}
      <section className="section-pad">
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 34 }}>
            <div style={{ color: '#b68f22', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', marginBottom: 6 }}>
              @AURELIALUXURY.OFFICIAL
            </div>
            <h2 className="font-serif" style={{ fontSize: '2.3rem', color: '#042419' }}>Instagram Gallery</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14 }}>
            {gallery.map((item) => (
              <Link
                key={item.id}
                href={`/product/${item.id}`}
                style={{ display: 'block', aspectRatio: '1 / 1', overflow: 'hidden', borderRadius: 4, border: '1px solid rgba(212,175,55,0.35)' }}
              >
                <img src={item.image_url} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 8. CUSTOMER REVIEWS */}
      <section className="section-pad" style={{ background: '#f2ece0', borderTop: '1px solid rgba(212,175,55,0.2)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 36 }}>
            <div style={{ color: '#b68f22', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', marginBottom: 6 }}>
              PATRON STORIES
            </div>
            <h2 className="font-serif" style={{ fontSize: '2.3rem', color: '#042419' }}>Customer Reviews</h2>
          </div>
          <div className="grid-3">
            {[
              {
                name: 'Ananya Deshmukh',
                city: 'Mumbai',
                quote: 'The emerald choker arrived in a velvet box with impeccable detailing. UPI verification was confirmed within minutes on WhatsApp.',
              },
              {
                name: 'Meera Krishnan',
                city: 'Chennai',
                quote: 'Wore the Bridal Maharani Jhumkas for my sister’s sangeet—lightweight, luminous finish, and looks truly regal in photographs.',
              },
              {
                name: 'Rhea Kapoor',
                city: 'New Delhi',
                quote: 'Aurelia Luxury’s freshwater pearl strand is my new signature piece. Packaging, finish, and concierge support feel genuinely international.',
              },
            ].map((rev) => (
              <div key={rev.name} style={{ background: '#fff', padding: 28, borderRadius: 4, border: '1px solid rgba(212,175,55,0.3)' }}>
                <div style={{ display: 'flex', gap: 4, marginBottom: 12 }}>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} size={15} color="#d4af37" fill="#d4af37" />
                  ))}
                </div>
                <p style={{ fontSize: '0.92rem', color: '#141917', fontStyle: 'italic', marginBottom: 16, lineHeight: 1.7 }}>
                  &ldquo;{rev.quote}&rdquo;
                </p>
                <div style={{ fontWeight: 700, color: '#042419', fontSize: '0.9rem' }}>{rev.name}</div>
                <div style={{ fontSize: '0.76rem', color: '#5b6560' }}>Verified Buyer • {rev.city}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
