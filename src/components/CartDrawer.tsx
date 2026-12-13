'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { X, Trash2, Plus, Minus, Tag, ArrowRight, ShoppingBag } from 'lucide-react';
import { useStore } from '@/context/StoreContext';

export default function CartDrawer() {
  const {
    cart,
    cartOpen,
    setCartOpen,
    removeFromCart,
    updateQuantity,
    subtotal,
    discountAmount,
    shippingFee,
    totalAmount,
    appliedDiscount,
    applyDiscountCode,
    removeDiscountCode,
  } = useStore();

  const [promoInput, setPromoInput] = useState('');
  const [promoMsg, setPromoMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [applying, setApplying] = useState(false);

  if (!cartOpen) return null;

  const handleApplyPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim()) return;
    setApplying(true);
    setPromoMsg(null);
    const res = await applyDiscountCode(promoInput);
    setApplying(false);
    if (res.ok) {
      setPromoMsg({ type: 'ok', text: `Code ${promoInput.toUpperCase()} applied!` });
      setPromoInput('');
    } else {
      setPromoMsg({ type: 'err', text: res.error || 'Invalid code' });
    }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex', justifyContent: 'flex-end' }}>
      {/* Backdrop */}
      <div
        onClick={() => setCartOpen(false)}
        style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(2,22,15,0.65)', backdropFilter: 'blur(3px)' }}
      />

      {/* Drawer Panel */}
      <aside style={{
        position: 'relative',
        width: '100%',
        maxWidth: 430,
        backgroundColor: '#faf7f0',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        borderLeft: '2px solid #d4af37',
        boxShadow: '-12px 0 40px rgba(0,0,0,0.35)',
      }}>
        {/* Header */}
        <div style={{
          backgroundColor: '#042419',
          color: '#f3e5ab',
          padding: '18px 22px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid rgba(212,175,55,0.35)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ShoppingBag size={20} color="#d4af37" />
            <h2 className="font-serif" style={{ fontSize: '1.35rem', letterSpacing: '0.08em' }}>YOUR JEWELLERY BAG</h2>
          </div>
          <button
            onClick={() => setCartOpen(false)}
            aria-label="Close cart"
            style={{ background: 'transparent', border: 'none', color: '#f3e5ab' }}
          >
            <X size={22} />
          </button>
        </div>

        {/* Cart Items */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 20 }}>
          {cart.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: '#5b6560' }}>
              <ShoppingBag size={42} color="#d4af37" style={{ margin: '0 auto 14px', opacity: 0.7 }} />
              <p className="font-serif" style={{ fontSize: '1.3rem', color: '#042419', marginBottom: 8 }}>
                Your Boutique Bag Is Empty
              </p>
              <p style={{ fontSize: '0.86rem', marginBottom: 22 }}>
                Explore our 80 handcrafted emerald, pearl, kundan, and diamond-look creations.
              </p>
              <Link href="/shop" onClick={() => setCartOpen(false)} className="btn-emerald">
                Explore Collection
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {cart.map(({ product, quantity }) => (
                <div
                  key={product.id}
                  style={{
                    display: 'flex',
                    gap: 14,
                    background: '#fff',
                    padding: 12,
                    borderRadius: 4,
                    border: '1px solid rgba(212,175,55,0.28)',
                  }}
                >
                  <img
                    src={product.image_url}
                    alt={product.name}
                    style={{ width: 76, height: 76, objectFit: 'cover', borderRadius: 3, border: '1px solid rgba(212,175,55,0.25)' }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                      <Link
                        href={`/product/${product.id}`}
                        onClick={() => setCartOpen(false)}
                        className="font-serif"
                        style={{ fontSize: '1.05rem', fontWeight: 600, color: '#042419', lineHeight: 1.25 }}
                      >
                        {product.name}
                      </Link>
                      <button
                        onClick={() => removeFromCart(product.id)}
                        aria-label={`Remove ${product.name}`}
                        style={{ background: 'transparent', border: 'none', color: '#9a3b3b' }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#5b6560', marginTop: 2 }}>{product.category}</div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
                      <div style={{ display: 'flex', alignItems: 'center', border: '1px solid rgba(212,175,55,0.45)', borderRadius: 2 }}>
                        <button
                          onClick={() => updateQuantity(product.id, quantity - 1)}
                          aria-label="Decrease quantity"
                          style={{ padding: '4px 8px', background: 'transparent', border: 'none', color: '#042419' }}
                        >
                          <Minus size={13} />
                        </button>
                        <span style={{ padding: '0 10px', fontSize: '0.84rem', fontWeight: 600 }}>{quantity}</span>
                        <button
                          onClick={() => updateQuantity(product.id, quantity + 1)}
                          aria-label="Increase quantity"
                          style={{ padding: '4px 8px', background: 'transparent', border: 'none', color: '#042419' }}
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                      <div style={{ fontWeight: 700, color: '#042419', fontSize: '0.95rem' }}>
                        ₹{(product.price_inr * quantity).toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Summary & Checkout */}
        {cart.length > 0 && (
          <div style={{ background: '#fff', borderTop: '1px solid rgba(212,175,55,0.35)', padding: 20 }}>
            {/* Promo Code Form */}
            {!appliedDiscount ? (
              <form onSubmit={handleApplyPromo} style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                <div style={{ position: 'relative', flex: 1 }}>
                  <Tag size={14} color="#b68f22" style={{ position: 'absolute', left: 10, top: 11 }} />
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Promo code (e.g. AURELIA10)"
                    style={{
                      width: '100%',
                      padding: '8px 10px 8px 30px',
                      border: '1px solid rgba(212,175,55,0.45)',
                      borderRadius: 2,
                      fontSize: '0.82rem',
                      textTransform: 'uppercase',
                    }}
                  />
                </div>
                <button type="submit" disabled={applying} className="btn-emerald" style={{ padding: '8px 14px', fontSize: '0.75rem' }}>
                  {applying ? '...' : 'Apply'}
                </button>
              </form>
            ) : (
              <div style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                background: '#eef6f2', border: '1px solid #0b4b36', padding: '7px 12px',
                borderRadius: 3, marginBottom: 10, fontSize: '0.8rem', color: '#042419',
              }}>
                <span>Applied: <strong>{appliedDiscount.code}</strong> (-₹{discountAmount.toLocaleString('en-IN')})</span>
                <button onClick={removeDiscountCode} style={{ background: 'transparent', border: 'none', color: '#9a3b3b', fontSize: '0.75rem', fontWeight: 600 }}>
                  Remove
                </button>
              </div>
            )}

            {promoMsg && (
              <p style={{ fontSize: '0.76rem', color: promoMsg.type === 'ok' ? '#0b4b36' : '#9a3b3b', marginBottom: 8 }}>
                {promoMsg.text}
              </p>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.86rem', marginBottom: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#5b6560' }}>
                <span>Subtotal</span>
                <span>₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              {discountAmount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#0b4b36', fontWeight: 600 }}>
                  <span>Privilege Discount</span>
                  <span>-₹{discountAmount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#5b6560' }}>
                <span>Insured Shipping</span>
                <span>{shippingFee === 0 ? 'Complimentary' : `₹${shippingFee}`}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.08rem', color: '#042419', borderTop: '1px solid rgba(212,175,55,0.25)', paddingTop: 8 }}>
                <span>Total Payable (INR)</span>
                <span>₹{totalAmount.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <Link
              href="/checkout"
              onClick={() => setCartOpen(false)}
              className="btn-gold"
              style={{ width: '100%' }}
            >
              Proceed to Prepaid Checkout <ArrowRight size={16} />
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
