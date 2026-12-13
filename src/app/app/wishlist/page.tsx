'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Heart } from 'lucide-react';
import { Product, useStore } from '@/context/StoreContext';
import ProductCard from '@/components/ProductCard';

export default function WishlistPage() {
  const { wishlist } = useStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/products')
      .then((r) => r.json())
      .then((d) => {
        const all: Product[] = d.products || [];
        setProducts(all.filter((p) => wishlist.includes(p.id)));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [wishlist]);

  return (
    <div className="container" style={{ padding: '48px 20px 76px' }}>
      <div style={{ textAlign: 'center', marginBottom: 36 }}>
        <Heart size={28} color="#d4af37" style={{ margin: '0 auto 10px' }} />
        <h1 className="font-serif" style={{ fontSize: '2.5rem', color: '#042419' }}>Your Saved Wishlist</h1>
        <p style={{ color: '#5b6560' }}>Curated pieces reserved for your wardrobe.</p>
      </div>

      {loading ? (
        <div className="grid-4">
          {[1, 2, 3, 4].map((i) => <div key={i} className="skeleton-shimmer" style={{ height: 340, borderRadius: 4 }} />)}
        </div>
      ) : products.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 56, background: '#fff', border: '1px solid rgba(212,175,55,0.3)', borderRadius: 4 }}>
          <h2 className="font-serif" style={{ fontSize: '1.6rem', color: '#042419', marginBottom: 10 }}>No Saved Pieces Yet</h2>
          <p style={{ color: '#5b6560', marginBottom: 20 }}>Tap the heart icon on any jewellery piece to save it here.</p>
          <Link href="/shop" className="btn-gold">Explore Catalogue</Link>
        </div>
      ) : (
        <div className="grid-4">
          {products.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  );
}
