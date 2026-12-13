'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Heart, ShoppingBag, Zap } from 'lucide-react';
import { Product, useStore } from '@/context/StoreContext';

export default function ProductCard({ product }: { product: Product }) {
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const router = useRouter();
  const wishlisted = isWishlisted(product.id);

  const handleBuyNow = () => {
    addToCart(product, 1, false);
    router.push('/checkout');
  };

  return (
    <div className="luxury-card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Image Container */}
      <div style={{ position: 'relative', aspectRatio: '4 / 4', overflow: 'hidden', backgroundColor: '#f2ece0' }}>
        <Link href={`/product/${product.id}`} style={{ display: 'block', width: '100%', height: '100%' }}>
          <img
            src={product.image_url}
            alt={product.name}
            loading="lazy"
            style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s ease' }}
          />
        </Link>

        {/* Badges */}
        <div style={{ position: 'absolute', top: 10, left: 10, display: 'flex', flexDirection: 'column', gap: 5 }}>
          {product.is_exclusive && (
            <span style={{ background: '#042419', color: '#d4af37', border: '1px solid #d4af37', fontSize: '0.65rem', fontWeight: 700, padding: '3px 8px', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              Exclusive
            </span>
          )}
          {product.is_new_arrival && !product.is_exclusive && (
            <span style={{ background: '#d4af37', color: '#02160f', fontSize: '0.65rem', fontWeight: 700, padding: '3px 8px', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              New Arrival
            </span>
          )}
        </div>

        {/* Wishlist Toggle */}
        <button
          onClick={() => toggleWishlist(product.id)}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          style={{
            position: 'absolute',
            top: 10,
            right: 10,
            width: 34,
            height: 34,
            borderRadius: '50%',
            background: 'rgba(250,247,240,0.92)',
            border: '1px solid rgba(212,175,55,0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Heart
            size={16}
            color={wishlisted ? '#b3261e' : '#042419'}
            fill={wishlisted ? '#b3261e' : 'none'}
          />
        </button>
      </div>

      {/* Details */}
      <div style={{ padding: '16px 16px 18px', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div style={{ fontSize: '0.7rem', color: '#b68f22', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 4 }}>
          {product.category}
        </div>
        <Link
          href={`/product/${product.id}`}
          className="font-serif"
          style={{ fontSize: '1.15rem', fontWeight: 600, color: '#042419', lineHeight: 1.25, marginBottom: 6 }}
        >
          {product.name}
        </Link>
        <p style={{
          fontSize: '0.8rem',
          color: '#5b6560',
          marginBottom: 12,
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          flex: 1,
        }}>
          {product.description}
        </p>

        {/* Price */}
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 12 }}>
          <span style={{ fontSize: '1.08rem', fontWeight: 700, color: '#042419' }}>
            ₹{product.price_inr.toLocaleString('en-IN')}
          </span>
          {product.compare_at_inr && (
            <span style={{ fontSize: '0.82rem', color: '#8a918d', textDecoration: 'line-through' }}>
              ₹{product.compare_at_inr.toLocaleString('en-IN')}
            </span>
          )}
        </div>

        {/* Actions */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <button
            onClick={() => addToCart(product, 1, true)}
            className="btn-emerald"
            style={{ padding: '9px 10px', fontSize: '0.72rem' }}
          >
            <ShoppingBag size={14} /> Add to Cart
          </button>
          <button
            onClick={handleBuyNow}
            className="btn-gold"
            style={{ padding: '9px 10px', fontSize: '0.72rem' }}
          >
            <Zap size={14} /> Buy Now
          </button>
        </div>
      </div>
    </div>
  );
}
