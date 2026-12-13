'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

export interface Product {
  id: number;
  slug: string;
  name: string;
  category: string;
  collection_slug: string;
  price_inr: number;
  compare_at_inr: number | null;
  description: string;
  material_note: string;
  image_url: string;
  stock: number;
  is_best_seller: boolean;
  is_new_arrival: boolean;
  is_trending: boolean;
  is_exclusive: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface AppliedDiscount {
  code: string;
  type: string;
  value: number;
  discount_inr: number;
}

interface StoreContextType {
  cart: CartItem[];
  wishlist: number[];
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (product: Product, qty?: number, openDrawer?: boolean) => void;
  removeFromCart: (productId: number) => void;
  updateQuantity: (productId: number, qty: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: number) => void;
  isWishlisted: (productId: number) => boolean;
  appliedDiscount: AppliedDiscount | null;
  applyDiscountCode: (code: string) => Promise<{ ok: boolean; error?: string }>;
  removeDiscountCode: () => void;
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  totalAmount: number;
  cartCount: number;
}

const StoreContext = createContext<StoreContextType | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [appliedDiscount, setAppliedDiscount] = useState<AppliedDiscount | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem('aurelia_cart_v1');
      const savedWish = localStorage.getItem('aurelia_wishlist_v1');
      const savedDisc = localStorage.getItem('aurelia_discount_v1');
      if (savedCart) setCart(JSON.parse(savedCart));
      if (savedWish) setWishlist(JSON.parse(savedWish));
      if (savedDisc) setAppliedDiscount(JSON.parse(savedDisc));
    } catch {
      // ignore storage parse issues
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem('aurelia_cart_v1', JSON.stringify(cart));
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem('aurelia_wishlist_v1', JSON.stringify(wishlist));
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    if (appliedDiscount) {
      localStorage.setItem('aurelia_discount_v1', JSON.stringify(appliedDiscount));
    } else {
      localStorage.removeItem('aurelia_discount_v1');
    }
  }, [appliedDiscount, hydrated]);

  const subtotal = cart.reduce((sum, item) => sum + item.product.price_inr * item.quantity, 0);

  const discountAmount = appliedDiscount
    ? appliedDiscount.type === 'percent'
      ? Math.round((subtotal * appliedDiscount.value) / 100)
      : Math.min(appliedDiscount.value, subtotal)
    : 0;

  const afterDiscount = Math.max(0, subtotal - discountAmount);
  const shippingFee = cart.length === 0 ? 0 : afterDiscount >= 2999 ? 0 : 149;
  const totalAmount = afterDiscount + shippingFee;
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const addToCart = (product: Product, qty = 1, openDrawer = true) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id
            ? { ...i, quantity: Math.min(product.stock || 20, i.quantity + qty) }
            : i
        );
      }
      return [...prev, { product, quantity: qty }];
    });
    if (openDrawer) setCartOpen(true);
  };

  const removeFromCart = (productId: number) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const updateQuantity = (productId: number, qty: number) => {
    if (qty <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.product.id === productId
          ? { ...i, quantity: Math.min(i.product.stock || 20, qty) }
          : i
      )
    );
  };

  const clearCart = () => {
    setCart([]);
    setAppliedDiscount(null);
  };

  const toggleWishlist = (productId: number) => {
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const isWishlisted = (productId: number) => wishlist.includes(productId);

  const applyDiscountCode = async (code: string) => {
    const res = await fetch('/api/discount/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, subtotal }),
    });
    const data = await res.json();
    if (!res.ok) {
      return { ok: false, error: data.error || 'Invalid code' };
    }
    setAppliedDiscount({
      code: data.code,
      type: data.type,
      value: data.value,
      discount_inr: data.discount_inr,
    });
    return { ok: true };
  };

  const removeDiscountCode = () => setAppliedDiscount(null);

  return (
    <StoreContext.Provider
      value={{
        cart,
        wishlist,
        cartOpen,
        setCartOpen,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        toggleWishlist,
        isWishlisted,
        appliedDiscount,
        applyDiscountCode,
        removeDiscountCode,
        subtotal,
        discountAmount,
        shippingFee,
        totalAmount,
        cartCount,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
