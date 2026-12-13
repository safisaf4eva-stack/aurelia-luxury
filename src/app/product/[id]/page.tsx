'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Heart, ShoppingBag, Zap, ShieldCheck, Truck, ArrowLeft, Check } from 'lucide-react';
import { Product, useStore } from '@/context/StoreContext';
import ProductCard from '@/components/ProductCard';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { addToCart, toggleWishlist, isWishlisted } = useStore();

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const res = await fetch(`/api/products/${params.id}`);
      if (res.ok) {
        const data = await res.json();
        setProduct(data.product);
        setRelated(data.related || []);
      }
      setLoading(false);
    }
    if (params.id) load();
  }, [params.id]);

  if (loading) {
    return (
      <div className="container" style={{ padding: '60px 20px' }}>
        <div className="grid-2">
          <div className="skeleton-shimmer" style={{ height: 480, borderRadius: 4 }} />
          <div className="skeleton-shimmer" style={{ height: 480, borderRadius: 4 }} />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container" style={{ padding: '80px 20px', textAlign: 'center' }}>
        <h1 className="font-serif" style={{ fontSize: '2rem', color: '#042419', marginBottom: 14 }}>Piece Not Found</h1>
        <Link href="/shop" className="btn-emerald">Return to Boutique</Link>
      </div>
    );
  }

  const wishlisted = isWishlisted(product.id);

  return (
    <div className="container" style={{ padding: '36px 20px 72px' }}>
      <Link href="/shop" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#042419', fontSize: '0.86rem', fontWeight: 600, marginBottom: 24 }}>
        <ArrowLeft size={16} /> Back to Shop All
      </Link>

      <div className="grid-2" style={{ gap: 44, alignItems: 'start' }}>
        {/* Product Image */}
        <div style={{ background: '#fff', padding: 14, border: '1px solid rgba(212,175,55,0.4)', borderRadius: 4 }}>
          <img
            src={product.image_url}
            alt={product.name}
            style={{ width: '100%', aspectRatio: '1 / 1', objectFit: 'cover', borderRadius: 3 }}
          />
        </div>

        {/* Details */}
        <div>
          <div style={{ color: '#b68f22', fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', marginBottom: 8 }}>
            {product.category}
          </div>
          <h1 className="font-serif" style={{ fontSize: '2.5rem', color: '#042419', lineHeight: 1.15, marginBottom: 14 }}>
            {product.name}
          </h1>

          <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 18 }}>
            <span style={{ fontSize: '1.8rem', fontWeight: 700, color: '#042419' }}>
              ₹{product.price_inr.toLocaleString('en-IN')}
            </span>
            {product.compare_at_inr && (
              <span style={{ fontSize: '1.1rem', color: '#8a918d', textDecoration: 'line-through' }}>
                ₹{product.compare_at_inr.toLocaleString('en-IN')}
              </span>
            )}
            <span style={{ fontSize: '0.78rem', color: '#0b4b36', fontWeight: 600 }}>Inclusive of all taxes</span>
          </div>

          <p style={{ color: '#141917', fontSize: '0.98rem', lineHeight: 1.75, marginBottom: 18 }}>
            {product.description}
          </p>

          <div style={{ background: '#f2ece0', borderLeft: '3px solid #d4af37', padding: '12px 16px', marginBottom: 24, fontSize: '0.86rem', color: '#042419' }}>
            <strong>Craftsmanship &amp; Material:</strong> {product.material_note}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 22 }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#042419' }}>Quantity:</span>
            <div style={{ display: 'flex', alignItems: 'center', border: '1px solid rgba(212,175,55,0.5)', background: '#fff' }}>
              <button onClick={() => setQty(Math.max(1, qty - 1))} style={{ padding: '8px 14px', background: 'transparent', border: 'none', fontWeight: 700 }}>-</button>
              <span style={{ padding: '0 14px', fontWeight: 600 }}>{qty}</span>
              <button onClick={() => setQty(Math.min(product.stock || 10, qty + 1))} style={{ padding: '8px 14px', background: 'transparent', border: 'none', fontWeight: 700 }}>+</button>
            </div>
            <span style={{ fontSize: '0.8rem', color: product.stock > 0 ? '#0b4b36' : '#9a3b3b', fontWeight: 600 }}>
              {product.stock > 0 ? `In Stock (${product.stock} available)` : 'Currently Out of Stock'}
            </span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 26 }}>
            <button
              onClick={() => addToCart(product, qty, true)}
              disabled={product.stock <= 0}
              className="btn-emerald"
              style={{ flex: '1 1 180px' }}
            >
              <ShoppingBag size={17} /> Add to Cart
            </button>
            <button
              onClick={() => {
                addToCart(product, qty, false);
                router.push('/checkout');
              }}
              disabled={product.stock <= 0}
              className="btn-gold"
              style={{ flex: '1 1 180px' }}
            >
              <Zap size={17} /> Buy Now
            </button>
            <button
              onClick={() => toggleWishlist(product.id)}
              aria-label="Toggle wishlist"
              style={{
                padding: '12px 16px',
                border: '1px solid #d4af37',
                background: '#fff',
                borderRadius: 2,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                color: '#042419',
                fontWeight: 600,
              }}
            >
              <Heart size={18} color={wishlisted ? '#b3261e' : '#042419'} fill={wishlisted ? '#b3261e' : 'none'} />
            </button>
          </div>

          <div style={{ borderTop: '1px solid rgba(212,175,55,0.3)', paddingTop: 18, display: 'flex', flexDirection: 'column', gap: 9, fontSize: '0.85rem', color: '#5b6560' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Check size={16} color="#0b4b36" /> Signature Aurelia Velvet Keepsake Box Included</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Truck size={16} color="#0b4b36" /> Complimentary Insured Pan-India Delivery on Orders Above ₹2,999</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><ShieldCheck size={16} color="#0b4b36" /> Secure Prepaid UPI Checkout (9840607865@apl) with Owner Verification</div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <div style={{ marginTop: 72 }}>
          <h2 className="font-serif" style={{ fontSize: '2rem', color: '#042419', marginBottom: 24 }}>
            Complementary Pieces
          </h2>
          <div className="grid-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
