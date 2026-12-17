import React from 'react';
import Link from 'next/link';
import { Sparkles, ShieldCheck, Truck, MessageCircle, Star } from 'lucide-react';
import { getDb, formatProduct, ProductRow } from '@/lib/db';
import ProductCard from '@/components/ProductCard';
import HeroSlideshow, { ShowcaseSlide, BuyerUpdateItem } from './components/HeroSlideshow';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function HomePage() {
  const db = await getDb();
  const heroBanner = db.prepare("SELECT * FROM banners WHERE slot = 'hero'").get() as
    | { headline: string; subheadline: string; cta_text: string; cta_href: string }
    | undefined;
  const rawCollections = db.prepare('SELECT * FROM collections ORDER BY sort_order ASC, id ASC').all() as Array<{
    id: number;
    slug: string;
    name: string;
    subtitle: string;
    description: string;
    image_url: string;
  }>;
  const collections = rawCollections.map((col) => {
    const match = db.prepare(
      'SELECT image_url FROM products WHERE collection_slug = ? ORDER BY id DESC LIMIT 1'
    ).get(col.slug) as { image_url?: string } | undefined;
    return match?.image_url ? { ...col, image_url: match.image_url } : col;
  });

  const bestSellers = (db.prepare('SELECT * FROM products WHERE is_best_seller = 1 ORDER BY id ASC LIMIT 8').all() as ProductRow[]).map(formatProduct);
  const newArrivals = (db.prepare('SELECT * FROM products WHERE is_new_arrival = 1 ORDER BY id DESC LIMIT 8').all() as ProductRow[]).map(formatProduct);
  const trending = (db.prepare('SELECT * FROM products WHERE is_trending = 1 ORDER BY id ASC LIMIT 4').all() as ProductRow[]).map(formatProduct);
  const exclusive = (db.prepare('SELECT * FROM products WHERE is_exclusive = 1 ORDER BY id ASC LIMIT 4').all() as ProductRow[]).map(formatProduct);
  const gallery = (db.prepare('SELECT id, name, image_url FROM products ORDER BY id DESC LIMIT 6').all() as Array<{ id: number; name: string; image_url: string }>);

  const latestProducts = (db.prepare('SELECT * FROM products ORDER BY id DESC LIMIT 4').all() as ProductRow[]).map(formatProduct);
  const classicProducts = (db.prepare('SELECT * FROM products ORDER BY id ASC LIMIT 4').all() as ProductRow[]).map(formatProduct);

  const mixedSlideProducts: Array<{ product: ReturnType<typeof formatProduct>; badge: string }> = [];
  const seenSlideIds = new Set<number>();
  const maxPairs = Math.max(latestProducts.length, classicProducts.length);
  for (let i = 0; i < maxPairs; i++) {
    const newest = latestProducts[i];
    if (newest && !seenSlideIds.has(newest.id)) {
      seenSlideIds.add(newest.id);
      mixedSlideProducts.push({ product: newest, badge: 'New Arrival' });
    }
    const classic = classicProducts[i];
    if (classic && !seenSlideIds.has(classic.id)) {
      seenSlideIds.add(classic.id);
      mixedSlideProducts.push({ product: classic, badge: 'Signature Classic' });
    }
  }

  const dynamicSlides: ShowcaseSlide[] = mixedSlideProducts.slice(0, 6).map(({ product, badge }) => ({
    badge,
    title: product.name,
    subtitle: `${product.category} • ₹${product.price_inr.toLocaleString('en-IN')}`,
    description: product.description || product.material_note || 'Handcrafted luxury jewellery from Aurelia Luxury.',
    image: product.image_url,
    imageAlt: product.name,
    isRound: false,
    ctaLabel: 'View Piece',
    ctaHref: `/product/${product.id}`,
    secondaryLabel: `Shop ${product.category}`,
    secondaryHref: `/shop?category=${encodeURIComponent(product.category)}`,
  }));

  const recentOrderRows = db.prepare(`
    SELECT o.customer_name, o.city, o.created_at, oi.product_id, oi.product_name, oi.product_image
    FROM orders o
    JOIN order_items oi ON o.id = oi.order_id
    ORDER BY o.created_at DESC, oi.id DESC
    LIMIT 6
  `).all() as Array<{
    customer_name: string;
    city: string;
    created_at: string;
    product_id: number;
    product_name: string;
    product_image: string;
  }>;

  const buyerUpdates: BuyerUpdateItem[] = recentOrderRows.map((row) => {
    const firstName = row.customer_name.trim().split(/\s+/)[0] || 'Patron';
    const city = row.city?.trim() || 'India';
    return {
      buyer: `${firstName} from ${city}`,
      product: row.product_name,
      image: row.product_image,
      time: 'Recent customer order',
      href: `/product/${row.product_id}`,
    };
  });

  if (buyerUpdates.length < 4) {
    const fallbackBuyers = [
      { name: 'Ananya', city: 'Mumbai' },
      { name: 'Rhea', city: 'New Delhi' },
      { name: 'Meera', city: 'Chennai' },
      { name: 'Kavya', city: 'Bengaluru' },
      { name: 'Diya', city: 'Jaipur' },
      { name: 'Sana', city: 'Hyderabad' },
    ];
    const usedHrefs = new Set(buyerUpdates.map((b) => b.href));
    let idx = 0;
    for (const { product, badge } of mixedSlideProducts) {
      if (buyerUpdates.length >= 6) break;
      const href = `/product/${product.id}`;
      if (usedHrefs.has(href)) continue;
      const person = fallbackBuyers[idx % fallbackBuyers.length];
      idx += 1;
      usedHrefs.add(href);
      buyerUpdates.push({
        buyer: `${person.name} from ${person.city}`,
        product: product.name,
        image: product.image_url,
        time: badge === 'New Arrival' ? 'Trending new arrival' : 'Popular classic piece',
        href,
      });
    }
  }

  return (
    <div>
      {/* 1. HERO SLIDESHOW & WELCOME OFFER POP-UP */}
      <HeroSlideshow
        headline={heroBanner?.headline || 'AURELIA LUXURY'}
        subheadline={heroBanner?.subheadline || 'Elegance Is an Art. Wear It Beautifully.'}
        ctaText={heroBanner?.cta_text || 'SHOP NOW'}
        ctaHref={heroBanner?.cta_href || '/shop'}
        dynamicSlides={dynamicSlides}
        buyerUpdates={buyerUpdates}
      />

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
                <img src={col.image_url} alt={col.name} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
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
                <img src={item.image_url} alt={item.name} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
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
