'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Search, SlidersHorizontal } from 'lucide-react';
import { Product } from '@/context/StoreContext';
import ProductCard from '@/components/ProductCard';

const CATEGORIES = [
  'All',
  'Necklaces',
  'Pendant sets',
  'Earrings',
  'Jhumkas',
  'Rings',
  'Bracelets',
  'Bangles',
  'Bridal sets',
  'Pearl jewellery',
  'Emerald jewellery',
  'Diamond-look jewellery',
  'Daily wear jewellery',
  'Party wear jewellery',
];

function ShopContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialCat = searchParams.get('category') || 'All';
  const initialSearch = searchParams.get('search') || '';
  const initialTag = searchParams.get('tag') || '';
  const initialCollection = searchParams.get('collection') || '';

  const [category, setCategory] = useState(initialCat);
  const [search, setSearch] = useState(initialSearch);
  const [tag, setTag] = useState(initialTag);
  const [collection, setCollection] = useState(initialCollection);
  const [sort, setSort] = useState('featured');
  const [maxPrice, setMaxPrice] = useState(30000);
  const [products, setProducts] = useState<Product[]>([]);
  const [availableCategories, setAvailableCategories] = useState<string[]>(CATEGORIES);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setCategory(searchParams.get('category') || 'All');
    setSearch(searchParams.get('search') || '');
    setTag(searchParams.get('tag') || '');
    setCollection(searchParams.get('collection') || '');
  }, [searchParams]);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      const qs = new URLSearchParams();
      if (category && category !== 'All') qs.set('category', category);
      if (search) qs.set('search', search);
      if (tag) qs.set('tag', tag);
      if (collection) qs.set('collection', collection);
      if (sort) qs.set('sort', sort);
      if (maxPrice < 30000) qs.set('maxPrice', String(maxPrice));

      try {
        const res = await fetch(`/api/products?${qs.toString()}`, { signal: controller.signal });
        const data = await res.json();
        setProducts(data.products || []);
        if (Array.isArray(data.categories)) {
          setAvailableCategories(Array.from(new Set([...CATEGORIES, ...data.categories])));
        }
      } catch {
        // aborted
      } finally {
        setLoading(false);
      }
    }
    load();
    return () => controller.abort();
  }, [category, search, tag, collection, sort, maxPrice]);

  const handleCategoryClick = (cat: string) => {
    setCategory(cat);
    setTag('');
    setCollection('');
    if (cat === 'All') {
      router.push('/shop');
    } else {
      router.push(`/shop?category=${encodeURIComponent(cat)}`);
    }
  };

  return (
    <div className="container" style={{ padding: '42px 20px 72px' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 34 }}>
        <div style={{ color: '#b68f22', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', marginBottom: 6 }}>
          AURELIA LUXURY CATALOGUE
        </div>
        <h1 className="font-serif" style={{ fontSize: '2.6rem', color: '#042419', marginBottom: 8 }}>
          {category !== 'All' ? category : tag === 'new-arrival' ? 'New Arrivals' : tag === 'best-seller' ? 'Best Sellers' : 'All Jewellery Creations'}
        </h1>
        <p style={{ color: '#5b6560', fontSize: '0.92rem' }}>
          Showing {products.length} handcrafted pieces • Every piece photographed individually
        </p>
      </div>

      {/* Search & Filter Controls */}
      <div style={{
        background: '#fff',
        border: '1px solid rgba(212,175,55,0.3)',
        borderRadius: 4,
        padding: 18,
        marginBottom: 26,
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
        gap: 14,
        alignItems: 'center',
      }}>
        <div style={{ position: 'relative' }}>
          <Search size={16} color="#b68f22" style={{ position: 'absolute', left: 12, top: 12 }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, stone, or style..."
            style={{ width: '100%', padding: '10px 12px 10px 36px', border: '1px solid rgba(212,175,55,0.4)', borderRadius: 2, fontSize: '0.88rem' }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <SlidersHorizontal size={16} color="#042419" />
          <label style={{ fontSize: '0.82rem', color: '#042419', whiteSpace: 'nowrap' }}>
            Max Price: <strong>₹{maxPrice.toLocaleString('en-IN')}</strong>
          </label>
          <input
            type="range"
            min={1000}
            max={30000}
            step={500}
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            style={{ flex: 1, accentColor: '#042419' }}
          />
        </div>

        <div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            style={{ width: '100%', padding: '10px 12px', border: '1px solid rgba(212,175,55,0.4)', borderRadius: 2, fontSize: '0.88rem', background: '#fff' }}
          >
            <option value="featured">Sort: Featured Curated</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="newest">Newest Arrivals</option>
          </select>
        </div>
      </div>

      {/* Category Pills */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 30, justifyContent: 'center' }}>
        {availableCategories.map((cat) => {
          const active = category === cat && !tag && !collection;
          return (
            <button
              key={cat}
              onClick={() => handleCategoryClick(cat)}
              style={{
                padding: '7px 14px',
                borderRadius: 999,
                fontSize: '0.78rem',
                fontWeight: 600,
                border: active ? '1px solid #d4af37' : '1px solid rgba(4,36,25,0.2)',
                background: active ? '#042419' : '#fff',
                color: active ? '#f3e5ab' : '#042419',
              }}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div key={idx} className="skeleton-shimmer" style={{ height: 380, borderRadius: 4 }} />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', background: '#fff', border: '1px solid rgba(212,175,55,0.3)', borderRadius: 4 }}>
          <h3 className="font-serif" style={{ fontSize: '1.6rem', color: '#042419', marginBottom: 8 }}>No Pieces Match Your Filter</h3>
          <p style={{ color: '#5b6560', marginBottom: 18 }}>Try clearing your search or widening the price range.</p>
          <button onClick={() => { setCategory('All'); setSearch(''); setTag(''); setCollection(''); setMaxPrice(30000); }} className="btn-emerald">
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="container" style={{ padding: 60, textAlign: 'center' }}>Loading Aurelia Luxury Catalogue...</div>}>
      <ShopContent />
    </Suspense>
  );
}
