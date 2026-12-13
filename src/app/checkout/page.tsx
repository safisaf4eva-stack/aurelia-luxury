'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ShieldCheck, Copy, Check, Download, Smartphone, Lock,
  MessageCircle, ArrowRight, AlertCircle
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';

interface CreatedOrder {
  id: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  shipping_address: string;
  subtotal_inr: number;
  discount_code: string | null;
  discount_inr: number;
  shipping_inr: number;
  total_inr: number;
  payment_status: string;
  order_status: string;
  upi_id: string;
  upi_intent_url: string;
  items: Array<{
    product_id: number;
    product_name: string;
    product_image: string;
    unit_price_inr: number;
    quantity: number;
  }>;
}

export default function CheckoutPage() {
  const {
    cart,
    subtotal,
    discountAmount,
    shippingFee,
    totalAmount,
    appliedDiscount,
    clearCart,
  } = useStore();

  const [form, setForm] = useState({
    customer_name: '',
    customer_phone: '',
    customer_email: '',
    shipping_address: '',
    city: '',
    state: '',
    pincode: '',
  });
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [createdOrder, setCreatedOrder] = useState<CreatedOrder | null>(null);

  const [copiedUpi, setCopiedUpi] = useState(false);
  const [utr, setUtr] = useState('');
  const [submittingUtr, setSubmittingUtr] = useState(false);
  const [utrSubmitted, setUtrSubmitted] = useState(false);
  const [utrError, setUtrError] = useState('');

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setOrderError('');
    setSubmittingOrder(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          discount_code: appliedDiscount?.code || null,
          items: cart.map((c) => ({ product_id: c.product.id, quantity: c.quantity })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setOrderError(data.error || 'Could not place order.');
      } else {
        setCreatedOrder(data.order);
        clearCart();
      }
    } catch {
      setOrderError('Network error while creating order.');
    } finally {
      setSubmittingOrder(false);
    }
  };

  const handleCopyUpi = async () => {
    await navigator.clipboard.writeText('9840607865@apl');
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2500);
  };

  const handleSubmitUtr = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createdOrder) return;
    setUtrError('');
    setSubmittingUtr(true);
    try {
      const res = await fetch(`/api/orders/${createdOrder.id}/utr`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ utr_number: utr }),
      });
      const data = await res.json();
      if (!res.ok) {
        setUtrError(data.error || 'Invalid UTR reference.');
      } else {
        setUtrSubmitted(true);
      }
    } catch {
      setUtrError('Failed to submit UTR.');
    } finally {
      setSubmittingUtr(false);
    }
  };

  const buildWhatsAppUrl = (order: CreatedOrder) => {
    const productLines = order.items
      .map((i) => `${i.product_name} (Qty: ${i.quantity})`)
      .join(', ');
    const totalQty = order.items.reduce((s, i) => s + i.quantity, 0);
    const msg = [
      `Hello AURELIA LUXURY, I have placed a Prepaid UPI order:`,
      `Customer Name: ${order.customer_name}`,
      `Order ID: ${order.id}`,
      `Product(s): ${productLines}`,
      `Total Quantity: ${totalQty}`,
      `Total Amount: ₹${order.total_inr.toLocaleString('en-IN')}`,
      `Delivery Address: ${order.shipping_address}`,
      `UPI Transaction Reference (UTR): ${utr || 'Pending submission'}`,
    ].join('\n');
    return `https://wa.me/919941102781?text=${encodeURIComponent(msg)}`;
  };

  if (cart.length === 0 && !createdOrder) {
    return (
      <div className="container" style={{ padding: '72px 20px', textAlign: 'center' }}>
        <img
          src="/images/aurelia-logo.png"
          alt="Aurelia Luxury"
          style={{ width: 84, height: 84, borderRadius: '50%', border: '2px solid #d4af37', margin: '0 auto 18px' }}
        />
        <h1 className="font-serif" style={{ fontSize: '2.2rem', color: '#042419', marginBottom: 10 }}>
          Your Jewellery Bag Is Empty
        </h1>
        <p style={{ color: '#5b6560', marginBottom: 24 }}>
          Select a piece from our curated collection before proceeding to checkout.
        </p>
        <Link href="/shop" className="btn-gold">Explore Jewellery</Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '40px 20px 76px' }}>
      {/* Checkout Header with Official Logo */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, marginBottom: 34, textAlign: 'center', flexWrap: 'wrap' }}>
        <img
          src="/images/aurelia-logo.png"
          alt="Aurelia Luxury Official Logo"
          style={{ width: 64, height: 64, borderRadius: '50%', border: '2px solid #d4af37', objectFit: 'cover' }}
        />
        <div style={{ textAlign: 'left' }}>
          <h1 className="font-serif" style={{ fontSize: '2.1rem', color: '#042419', lineHeight: 1.1 }}>
            {createdOrder ? 'AURELIA LUXURY Secure Prepaid Payment' : 'Boutique Checkout'}
          </h1>
          <p style={{ fontSize: '0.84rem', color: '#5b6560' }}>
            Where Elegance Meets Timeless Beauty • Insured Pan-India Dispatch
          </p>
        </div>
      </div>

      {/* STEP 1: DELIVERY DETAILS */}
      {!createdOrder ? (
        <div className="grid-2" style={{ alignItems: 'start', gap: 36 }}>
          <form
            onSubmit={handleCreateOrder}
            style={{ background: '#fff', padding: 28, borderRadius: 4, border: '1px solid rgba(212,175,55,0.35)' }}
          >
            <h2 className="font-serif" style={{ fontSize: '1.6rem', color: '#042419', marginBottom: 18 }}>
              1. Delivery Information
            </h2>

            {orderError && (
              <div style={{ background: '#fdecec', color: '#9a3b3b', padding: '10px 14px', borderRadius: 3, marginBottom: 16, fontSize: '0.86rem' }}>
                {orderError}
              </div>
            )}

            <div style={{ display: 'grid', gap: 14 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#042419', marginBottom: 5 }}>Full Name *</label>
                <input required type="text" value={form.customer_name} onChange={(e) => setForm({ ...form, customer_name: e.target.value })} placeholder="e.g. Ananya Sharma" style={inputStyle} />
              </div>

              <div className="grid-2" style={{ gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#042419', marginBottom: 5 }}>Mobile / WhatsApp Number *</label>
                  <input required type="tel" value={form.customer_phone} onChange={(e) => setForm({ ...form, customer_phone: e.target.value })} placeholder="+91 98XXXXXXXX" style={inputStyle} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#042419', marginBottom: 5 }}>Email Address *</label>
                  <input required type="email" value={form.customer_email} onChange={(e) => setForm({ ...form, customer_email: e.target.value })} placeholder="you@example.com" style={inputStyle} />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#042419', marginBottom: 5 }}>Complete Delivery Address *</label>
                <textarea required rows={3} value={form.shipping_address} onChange={(e) => setForm({ ...form, shipping_address: e.target.value })} placeholder="House/Flat No., Building, Street, Landmark" style={inputStyle} />
              </div>

              <div className="grid-3" style={{ gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#042419', marginBottom: 5 }}>City *</label>
                  <input required type="text" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="Chennai" style={inputStyle} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#042419', marginBottom: 5 }}>State *</label>
                  <input required type="text" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} placeholder="Tamil Nadu" style={inputStyle} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#042419', marginBottom: 5 }}>PIN Code *</label>
                  <input required type="text" pattern="[0-9]{6}" value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} placeholder="600001" style={inputStyle} />
                </div>
              </div>
            </div>

            <button type="submit" disabled={submittingOrder} className="btn-gold" style={{ width: '100%', marginTop: 22 }}>
              {submittingOrder ? 'Generating Secure Order...' : 'Continue to Prepaid UPI Payment'} <ArrowRight size={16} />
            </button>
          </form>

          {/* Order Summary Sidebar */}
          <div style={{ background: '#042419', color: '#faf7f0', padding: 28, borderRadius: 4, border: '1.5px solid #d4af37' }}>
            <h2 className="font-serif gold-gradient-text" style={{ fontSize: '1.6rem', marginBottom: 18 }}>
              Order Summary
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 18 }}>
              {cart.map(({ product, quantity }) => (
                <div key={product.id} style={{ display: 'flex', gap: 12, alignItems: 'center', borderBottom: '1px solid rgba(212,175,55,0.18)', paddingBottom: 10 }}>
                  <img src={product.image_url} alt={product.name} style={{ width: 54, height: 54, objectFit: 'cover', borderRadius: 3, border: '1px solid #d4af37' }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#f3e5ab' }}>{product.name}</div>
                    <div style={{ fontSize: '0.76rem', color: 'rgba(250,247,240,0.72)' }}>Qty: {quantity} × ₹{product.price_inr.toLocaleString('en-IN')}</div>
                  </div>
                  <div style={{ fontWeight: 700, color: '#d4af37' }}>₹{(product.price_inr * quantity).toLocaleString('en-IN')}</div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.9rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Subtotal</span>
                <span>₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              {discountAmount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#a8f0c6' }}>
                  <span>Discount ({appliedDiscount?.code})</span>
                  <span>-₹{discountAmount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Insured Shipping</span>
                <span>{shippingFee === 0 ? 'Complimentary' : `₹${shippingFee}`}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.25rem', fontWeight: 700, color: '#f3e5ab', borderTop: '1px solid rgba(212,175,55,0.35)', paddingTop: 12, marginTop: 6 }}>
                <span>Total Payable</span>
                <span>₹{totalAmount.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div style={{ marginTop: 18, padding: 12, background: 'rgba(212,175,55,0.1)', border: '1px solid rgba(212,175,55,0.3)', borderRadius: 3, fontSize: '0.8rem', color: '#f3e5ab', display: 'flex', gap: 8 }}>
              <Lock size={16} color="#d4af37" style={{ flexShrink: 0, marginTop: 2 }} />
              <span>Prepaid UPI Only (Google Pay, PhonePe, Paytm, Navi, BHIM). Orders are confirmed after owner verification.</span>
            </div>
          </div>
        </div>
      ) : (
        /* STEP 2: AURELIA LUXURY SECURE PREPAID UPI PAYMENT */
        <div className="grid-2" style={{ alignItems: 'start', gap: 36 }}>
          {/* Left: Exact Navi QR Code & UPI Controls */}
          <div style={{ background: '#fff', padding: 30, borderRadius: 4, border: '2px solid #d4af37', textAlign: 'center' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#042419', color: '#f3e5ab', padding: '5px 14px', borderRadius: 999, fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.1em', marginBottom: 14 }}>
              <ShieldCheck size={15} color="#d4af37" /> AURELIA LUXURY SECURE PREPAID PAYMENT
            </div>

            <div style={{ fontSize: '0.9rem', color: '#5b6560', marginBottom: 4 }}>
              Unique Order ID: <strong style={{ color: '#042419' }}>{createdOrder.id}</strong>
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 700, color: '#042419', marginBottom: 16 }}>
              ₹{createdOrder.total_inr.toLocaleString('en-IN')}
            </div>

            {/* EXACT UPLOADED NAVI QR CODE - UNMODIFIED, SHARP, SCANNABLE */}
            <div style={{ display: 'inline-block', padding: 12, background: '#fff', border: '1px solid rgba(4,36,25,0.18)', borderRadius: 6, marginBottom: 14 }}>
              <img
                src="/images/upi-qr.jpeg"
                alt="Aurelia Luxury Official Navi UPI QR Code"
                style={{ width: '100%', maxWidth: 300, height: 'auto', display: 'block' }}
              />
            </div>

            {/* UPI ID Display & Copy */}
            <div style={{ background: '#f2ece0', padding: '12px 16px', borderRadius: 4, border: '1px solid rgba(212,175,55,0.45)', marginBottom: 14 }}>
              <div style={{ fontSize: '0.75rem', color: '#5b6560', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Official UPI ID</div>
              <div style={{ fontSize: '1.15rem', fontWeight: 700, color: '#042419', margin: '4px 0 10px' }}>9840607865@apl</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
                <button onClick={handleCopyUpi} type="button" className="btn-emerald" style={{ padding: '9px 16px', fontSize: '0.76rem' }}>
                  {copiedUpi ? <><Check size={14} /> Copied UPI ID</> : <><Copy size={14} /> Copy UPI ID</>}
                </button>
                <a href="/images/upi-qr.jpeg" download="Aurelia-Luxury-UPI-QR.jpeg" className="btn-outline-gold" style={{ color: '#042419', borderColor: '#042419', padding: '9px 16px', fontSize: '0.76rem' }}>
                  <Download size={14} /> Download QR
                </a>
                <a href={createdOrder.upi_intent_url} className="btn-gold" style={{ padding: '9px 16px', fontSize: '0.76rem' }}>
                  <Smartphone size={14} /> Pay via UPI App
                </a>
              </div>
            </div>

            {/* Supported UPI Apps */}
            <div style={{ fontSize: '0.78rem', color: '#5b6560', marginBottom: 12 }}>
              Supported Apps: <strong>Google Pay • PhonePe • Paytm • Navi • BHIM &amp; All UPI Apps</strong>
            </div>

            {/* Static QR Security Notice */}
            <div style={{ background: '#fff8e6', border: '1px solid #d4af37', borderRadius: 4, padding: 12, textAlign: 'left', fontSize: '0.79rem', color: '#5b4710', display: 'flex', gap: 8 }}>
              <AlertCircle size={18} color="#b68f22" style={{ flexShrink: 0, marginTop: 2 }} />
              <span>
                <strong>Important Security Notice:</strong> Because this is our static boutique QR code, please verify the recipient UPI ID (<strong>9840607865@apl</strong>) and enter the exact order total (<strong>₹{createdOrder.total_inr.toLocaleString('en-IN')}</strong>) in your UPI app before confirming payment. Orders remain <strong>PAYMENT VERIFICATION PENDING</strong> until verified by the owner.
              </span>
            </div>
          </div>

          {/* Right: UTR Submission & WhatsApp Confirmation */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            <div style={{ background: '#042419', color: '#faf7f0', padding: 28, borderRadius: 4, border: '1.5px solid #d4af37' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
                <span style={{ fontSize: '0.76rem', letterSpacing: '0.12em', color: '#d4af37', textTransform: 'uppercase' }}>
                  Order Status
                </span>
                <span style={{ background: '#d4af37', color: '#02160f', padding: '4px 10px', borderRadius: 2, fontSize: '0.72rem', fontWeight: 700 }}>
                  {createdOrder.payment_status}
                </span>
              </div>

              <h2 className="font-serif gold-gradient-text" style={{ fontSize: '1.65rem', marginBottom: 10 }}>
                Submit UPI Transaction Reference (UTR)
              </h2>
              <p style={{ fontSize: '0.86rem', color: 'rgba(250,247,240,0.82)', marginBottom: 16 }}>
                After completing your UPI transfer of <strong>₹{createdOrder.total_inr.toLocaleString('en-IN')}</strong>, enter your 12-digit UTR / UPI Reference Number below. Our owner will verify your payment and confirm your order.
              </p>

              {!utrSubmitted ? (
                <form onSubmit={handleSubmitUtr}>
                  {utrError && (
                    <div style={{ background: '#fdecec', color: '#9a3b3b', padding: '8px 12px', borderRadius: 3, marginBottom: 10, fontSize: '0.82rem' }}>
                      {utrError}
                    </div>
                  )}
                  <input
                    required
                    type="text"
                    value={utr}
                    onChange={(e) => setUtr(e.target.value)}
                    placeholder="Enter 12-digit UPI UTR / Reference Number"
                    style={{ ...inputStyle, marginBottom: 12 }}
                  />
                  <button type="submit" disabled={submittingUtr} className="btn-gold" style={{ width: '100%' }}>
                    {submittingUtr ? 'Saving UTR...' : 'Submit UTR for Owner Verification'}
                  </button>
                </form>
              ) : (
                <div style={{ background: 'rgba(212,175,55,0.14)', border: '1px solid #d4af37', padding: 16, borderRadius: 4 }}>
                  <div style={{ fontWeight: 700, color: '#f3e5ab', marginBottom: 4 }}>
                    UTR Reference Received: {utr}
                  </div>
                  <p style={{ fontSize: '0.84rem', color: 'rgba(250,247,240,0.88)' }}>
                    Your order <strong>{createdOrder.id}</strong> is saved as <strong>PAYMENT VERIFICATION PENDING</strong>. Once the owner verifies the credit to 9840607865@apl, your status becomes <strong>PAID &amp; CONFIRMED</strong>.
                  </p>
                </div>
              )}
            </div>

            {/* WhatsApp Order Support Card */}
            <div style={{ background: '#fff', padding: 24, borderRadius: 4, border: '1px solid rgba(212,175,55,0.35)' }}>
              <h3 className="font-serif" style={{ fontSize: '1.45rem', color: '#042419', marginBottom: 8 }}>
                Send Order Details via WhatsApp
              </h3>
              <p style={{ fontSize: '0.85rem', color: '#5b6560', marginBottom: 14 }}>
                Share your pre-filled order summary and UTR directly with our owner on WhatsApp (<strong>+91 99411 02781</strong>) for priority verification.
              </p>
              <a
                href={buildWhatsAppUrl(createdOrder)}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 10,
                  background: '#128C7E',
                  color: '#fff',
                  padding: '13px 20px',
                  borderRadius: 3,
                  fontWeight: 600,
                  fontSize: '0.88rem',
                  letterSpacing: '0.05em',
                }}
              >
                <MessageCircle size={18} /> WhatsApp Checkout Confirmation
              </a>

              <div style={{ marginTop: 14, textAlign: 'center' }}>
                <Link href={`/track-order?orderId=${createdOrder.id}`} style={{ fontSize: '0.84rem', color: '#042419', fontWeight: 600, textDecoration: 'underline' }}>
                  Track Order {createdOrder.id} Status →
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '11px 14px',
  border: '1px solid rgba(212,175,55,0.45)',
  borderRadius: 2,
  fontSize: '0.9rem',
  background: '#fff',
  color: '#141917',
};
