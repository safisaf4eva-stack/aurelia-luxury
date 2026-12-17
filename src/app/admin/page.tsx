'use client';



import React, { useEffect, useState } from 'react';

import { useRouter } from 'next/navigation';

import {

  LogOut, Package, Gem, Layers, BarChart3, CheckCircle, XCircle,

  Plus, Trash2, Edit3, Upload

} from 'lucide-react';

import { Product } from '@/context/StoreContext';



const CATEGORIES = [

  'Necklaces', 'Pendant sets', 'Earrings', 'Jhumkas', 'Rings',

  'Bracelets', 'Bangles', 'Bridal sets', 'Pearl jewellery',

  'Emerald jewellery', 'Diamond-look jewellery', 'Daily wear jewellery', 'Party wear jewellery',

];



const DELIVERY_STATUSES = [

  'PAYMENT VERIFICATION PENDING',

  'CONFIRMED',

  'PROCESSING',

  'PACKED',

  'SHIPPED',

  'OUT FOR DELIVERY',

  'DELIVERED',

  'CANCELLED',

];



interface AdminOrder {

  id: string;

  customer_name: string;

  customer_phone: string;

  customer_email: string;

  shipping_address: string;

  city: string;

  state: string;

  pincode: string;

  total_inr: number;

  payment_status: string;

  order_status: string;

  utr_number: string;

  payment_notes: string;

  created_at: string;

  items: Array<{ product_name: string; quantity: number; unit_price_inr: number }>;

}



export default function AdminDashboardPage() {

  const router = useRouter();

  const [owner, setOwner] = useState<{ email: string; name: string } | null>(null);

  const [tab, setTab] = useState<'orders' | 'products' | 'collections' | 'reports'>('orders');

  const [orders, setOrders] = useState<AdminOrder[]>([]);

  const [products, setProducts] = useState<Product[]>([]);

  const [collections, setCollections] = useState<Array<{ id: number; slug: string; name: string; subtitle: string; image_url: string }>>([]);

  const [banners, setBanners] = useState<Array<{ slot: string; headline: string; subheadline: string; cta_text: string }>>([]);

  const [reports, setReports] = useState<Record<string, unknown> | null>(null);

  const [loading, setLoading] = useState(true);

  const [statusMsg, setStatusMsg] = useState('');



  // Product Form Modal / Drawer State

  const [editingId, setEditingId] = useState<number | null>(null);

  const [prodForm, setProdForm] = useState({

    name: '',

    category: 'Necklaces',

    price_inr: '',

    description: '',

    material_note: 'Handcrafted artisanal jewellery',

    image_url: '',

    stock: '10',

    is_best_seller: false,

    is_new_arrival: false,

    is_trending: false,

    is_exclusive: false,

  });

  const [uploadingImg, setUploadingImg] = useState(false);

  const [customCategory, setCustomCategory] = useState('');



  // New Collection Form

  const [colForm, setColForm] = useState({ name: '', subtitle: '', description: '', image_url: '/images/products/prod-01.jpg' });



  const loadAll = async () => {

    const statusRes = await fetch('/api/admin/status');

    const statusData = await statusRes.json();

    if (!statusData.authenticated) {

      router.replace('/admin/login');

      return;

    }

    setOwner(statusData.owner);



    const [oRes, pRes, cRes, bRes, rRes] = await Promise.all([

      fetch('/api/admin/orders'),

      fetch('/api/admin/products'),

      fetch('/api/admin/collections'),

      fetch('/api/admin/banners'),

      fetch('/api/admin/reports'),

    ]);



    if (oRes.ok) setOrders((await oRes.json()).orders || []);

    if (pRes.ok) setProducts((await pRes.json()).products || []);

    if (cRes.ok) setCollections((await cRes.json()).collections || []);

    if (bRes.ok) setBanners((await bRes.json()).banners || []);

    if (rRes.ok) setReports(await rRes.json());

    setLoading(false);

  };



  useEffect(() => {

    loadAll();

  }, []);



  const handleLogout = async () => {

    await fetch('/api/admin/logout', { method: 'POST' });

    router.push('/admin/login');

  };



  const handleVerifyPayment = async (orderId: string, action: 'approve_payment' | 'reject_payment') => {

    const res = await fetch(`/api/admin/orders/${orderId}`, {

      method: 'PATCH',

      headers: { 'Content-Type': 'application/json' },

      body: JSON.stringify({ action }),

    });

    if (res.ok) {

      setStatusMsg(`Order ${orderId} updated (${action === 'approve_payment' ? 'PAID & CONFIRMED' : 'REJECTED'}).`);

      loadAll();

    }

  };



  const handleDeliveryChange = async (orderId: string, order_status: string) => {

    const res = await fetch(`/api/admin/orders/${orderId}`, {

      method: 'PATCH',

      headers: { 'Content-Type': 'application/json' },

      body: JSON.stringify({ order_status }),

    });

    if (res.ok) {

      setStatusMsg(`Order ${orderId} delivery status set to ${order_status}.`);

      loadAll();

    }

  };



  const compressImage = (file: File): Promise&lt;File&gt; =>

    new Promise((resolve) => {

      if (file.size <= 900 * 1024) return resolve(file);

      const img = new Image();

      const objUrl = URL.createObjectURL(file);

      img.onload = () => {

        URL.revokeObjectURL(objUrl);

        const maxDim = 1200;

        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));

        const canvas = document.createElement('canvas');

        canvas.width = Math.round(img.width * scale);

        canvas.height = Math.round(img.height * scale);

        const ctx = canvas.getContext('2d');

        if (!ctx) return resolve(file);

        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        canvas.toBlob(

          (blob) => resolve(blob ? new File([blob], file.name.replace(/\.[^.]+$/, '.jpg'), { type: 'image/jpeg' }) : file),

          'image/jpeg',

          0.84

        );

      };

      img.onerror = () => {

        URL.revokeObjectURL(objUrl);

        resolve(file);

      };

      img.src = objUrl;

    });



  const handleImageUpload = async (e: React.ChangeEvent&lt;HTMLInputElement&gt;) => {

    const rawFile = e.target.files?.[0];

    if (!rawFile) return;

    setUploadingImg(true);

    try {

      const file = await compressImage(rawFile);

      const fd = new FormData();

      fd.append('file', file);

      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });

      const data = await res.json().catch(() => ({}));

      if (res.ok && data.url) {

        setProdForm((prev) => ({ ...prev, image_url: data.url }));

        setStatusMsg('Photograph uploaded successfully.');

      } else {

        setStatusMsg(data.error || 'Photograph upload failed. Please try a smaller image.');

      }

    } catch {

      setStatusMsg('Photograph upload failed. Please try again.');

    } finally {

      setUploadingImg(false);

    }

  };



  const handleSaveProduct = async (e: React.FormEvent) => {

    e.preventDefault();

    const finalCategory = prodForm.category === '__new__' ? customCategory.trim() : prodForm.category;

    if (!finalCategory) {

      setStatusMsg('Please enter a name for the new category.');

      return;

    }

    const payload = {

      ...prodForm,

      category: finalCategory,

      price_inr: Number(prodForm.price_inr),

      stock: Number(prodForm.stock),

    };

    const res = editingId

      ? await fetch(`/api/admin/products/${editingId}`, {

          method: 'PATCH',

          headers: { 'Content-Type': 'application/json' },

          body: JSON.stringify(payload),

        })

      : await fetch('/api/admin/products', {

          method: 'POST',

          headers: { 'Content-Type': 'application/json' },

          body: JSON.stringify(payload),

        });



    if (res.ok) {

      setStatusMsg(editingId ? 'Product updated.' : 'New jewellery piece added.');

      setEditingId(null);

      setCustomCategory('');

      setProdForm({

        name: '', category: 'Necklaces', price_inr: '', description: '',

        material_note: 'Handcrafted artisanal jewellery', image_url: '', stock: '10',

        is_best_seller: false, is_new_arrival: false, is_trending: false, is_exclusive: false,

      });

      loadAll();

    } else {

      const errData = await res.json().catch(() => ({}));

      setStatusMsg(errData.error || 'Failed to save product.');

    }

  };



  const handleEditClick = (p: Product) => {

    setEditingId(p.id);

    setProdForm({

      name: p.name,

      category: p.category,

      price_inr: String(p.price_inr),

      description: p.description,

      material_note: p.material_note,

      image_url: p.image_url,

      stock: String(p.stock),

      is_best_seller: p.is_best_seller,

      is_new_arrival: p.is_new_arrival,

      is_trending: p.is_trending,

      is_exclusive: p.is_exclusive,

    });

    window.scrollTo({ top: 0, behavior: 'smooth' });

  };



  const handleDeleteProduct = async (id: number) => {

    const res = await fetch(`/api/admin/products/${id}`, { method: 'DELETE' });

    if (res.ok) {

      setStatusMsg(`Product #${id} deleted.`);

      loadAll();

    }

  };



  const handleAddCollection = async (e: React.FormEvent) => {

    e.preventDefault();

    const res = await fetch('/api/admin/collections', {

      method: 'POST',

      headers: { 'Content-Type': 'application/json' },

      body: JSON.stringify(colForm),

    });

    if (res.ok) {

      setColForm({ name: '', subtitle: '', description: '', image_url: '/images/products/prod-01.jpg' });

      setStatusMsg('Collection created.');

      loadAll();

    }

  };



  const handleUpdateBanner = async (slot: string, headline: string, subheadline: string) => {

    const res = await fetch('/api/admin/banners', {

      method: 'PATCH',

      headers: { 'Content-Type': 'application/json' },

      body: JSON.stringify({ slot, headline, subheadline }),

    });

    if (res.ok) {

      setStatusMsg(`Banner '${slot}' updated.`);

      loadAll();

    }

  };



  if (loading) {

    return <div className="container" style={{ padding: '80px 20px', textAlign: 'center' }}>Loading Private Owner Dashboard...&lt;/div&gt;;

  }



  const orderStats = (reports?.orderStats || {}) as Record<string, number>;

  const categoryBreakdown = (reports?.categoryBreakdown || []) as Array<{ category: string; product_count: number; avg_price_inr: number }>;

  const availableCategories = Array.from(

    new Set([...CATEGORIES, ...products.map((p) => p.category).filter(Boolean)])

  );



  return (

    <div style={{ background: '#f5f2ea', minHeight: '85vh', paddingBottom: 64 }}>

      {/* Top Owner Bar */}

      <div style={{ background: '#042419', color: '#f3e5ab', padding: '18px 0', borderBottom: '2px solid #d4af37' }}>

        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>

          &lt;div&gt;

            <div style={{ fontSize: '0.72rem', letterSpacing: '0.14em', color: '#d4af37', textTransform: 'uppercase' }}>

              AURELIA LUXURY • PRIVATE OWNER CONSOLE

            &lt;/div&gt;

            <h1 className="font-serif" style={{ fontSize: '1.8rem' }}>

              Welcome, {owner?.name} ({owner?.email})

            &lt;/h1&gt;

          &lt;/div&gt;

          <button onClick={handleLogout} className="btn-outline-gold" style={{ padding: '8px 16px', fontSize: '0.76rem' }}>

            &lt;LogOut size={15} /&gt; Sign Out

          &lt;/button&gt;

        &lt;/div&gt;

      &lt;/div&gt;



      <div className="container" style={{ paddingTop: 28 }}>

        {statusMsg && (

          <div style={{ background: '#e7f5ee', border: '1px solid #0b4b36', color: '#042419', padding: '10px 16px', borderRadius: 4, marginBottom: 18, fontSize: '0.88rem', fontWeight: 600 }}>

            {statusMsg}

          </div>

        )}



        {/* Navigation Tabs */}

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 26 }}>

          <button onClick={() => setTab('orders')} className={tab === 'orders' ? 'btn-gold' : 'btn-emerald'}>

            <Package size={16} /> Orders &amp; UPI Verification ({orders.length})

          </button>

          <button onClick={() => setTab('products')} className={tab === 'products' ? 'btn-gold' : 'btn-emerald'}>

            <Gem size={16} /> Jewellery Catalogue ({products.length})

          </button>

          <button onClick={() => setTab('collections')} className={tab === 'collections' ? 'btn-gold' : 'btn-emerald'}>

            <Layers size={16} /> Collections &amp; Banners

          </button>

          <button onClick={() => setTab('reports')} className={tab === 'reports' ? 'btn-gold' : 'btn-emerald'}>

            <BarChart3 size={16} /> Sales Reports

          </button>

        </div>



        {/* TAB 1: ORDERS & UPI VERIFICATION */}

        {tab === 'orders' && (

          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

            {orders.length === 0 ? (

              <div style={{ background: '#fff', padding: 40, textAlign: 'center', borderRadius: 4, border: '1px solid rgba(212,175,55,0.3)' }}>

                No customer orders placed yet. Orders submitted at checkout will appear here for UPI verification.

              </div>

            ) : (

              orders.map((o) => (

                <div key={o.id} style={{ background: '#fff', padding: 22, borderRadius: 4, border: '1px solid rgba(212,175,55,0.35)' }}>

                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, borderBottom: '1px solid #eee', paddingBottom: 12, marginBottom: 12 }}>

                    <div>

                      <strong style={{ fontSize: '1.1rem', color: '#042419' }}>{o.id}</strong>

                      <span style={{ marginLeft: 10, fontSize: '0.8rem', color: '#5b6560' }}>{o.created_at}</span>

                    </div>

                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>

                      <span style={{

                        padding: '4px 10px', borderRadius: 3, fontSize: '0.75rem', fontWeight: 700,

                        background: o.payment_status === 'PAID' ? '#e5f5ec' : o.payment_status === 'PAYMENT REJECTED' ? '#fdecec' : '#fff8e1',

                        color: o.payment_status === 'PAID' ? '#0b4b36' : o.payment_status === 'PAYMENT REJECTED' ? '#9a3b3b' : '#8a6500',

                      }}>

                        {o.payment_status}

                      </span>

                      <span style={{ padding: '4px 10px', borderRadius: 3, fontSize: '0.75rem', fontWeight: 700, background: '#042419', color: '#f3e5ab' }}>

                        {o.order_status}

                      </span>

                    </div>

                  </div>



                  <div className="grid-2" style={{ gap: 18, marginBottom: 14 }}>

                    <div style={{ fontSize: '0.86rem' }}>

                      <div><strong>Customer:</strong> {o.customer_name} ({o.customer_phone} • {o.customer_email})</div>

                      <div><strong>Address:</strong> {o.shipping_address}, {o.city}, {o.state} - {o.pincode}</div>

                      <div><strong>UTR / Ref No:</strong> <span style={{ color: '#042419', fontWeight: 700 }}>{o.utr_number || 'Not submitted yet'}</span></div>

                    </div>

                    <div style={{ fontSize: '0.86rem' }}>

                      <div><strong>Order Total:</strong> <span style={{ fontSize: '1.1rem', fontWeight: 700, color: '#042419' }}>₹{o.total_inr.toLocaleString('en-IN')}</span></div>

                      <div style={{ marginTop: 4 }}>

                        {o.items.map((it, idx) => (

                          <div key={idx}>• {it.product_name} × {it.quantity} (₹{it.unit_price_inr.toLocaleString('en-IN')})</div>

                        ))}

                      </div>

                    </div>

                  </div>



                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>

                    {o.payment_status !== 'PAID' && (

                      <button onClick={() => handleVerifyPayment(o.id, 'approve_payment')} className="btn-emerald" style={{ padding: '8px 14px', fontSize: '0.76rem' }}>

                        <CheckCircle size={15} /> Verify &amp; Approve UPI Payment

                      </button>

                    )}

                    {o.payment_status !== 'PAYMENT REJECTED' && (

                      <button onClick={() => handleVerifyPayment(o.id, 'reject_payment')} style={{ padding: '8px 14px', fontSize: '0.76rem', background: '#9a3b3b', color: '#fff', border: 'none', borderRadius: 2, display: 'inline-flex', alignItems: 'center', gap: 6 }}>

                        <XCircle size={15} /> Reject Payment Claim

                      </button>

                    )}

                    <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>

                      <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Delivery Status:</label>

                      <select

                        value={o.order_status}

                        onChange={(e) => handleDeliveryChange(o.id, e.target.value)}

                        style={{ padding: '7px 10px', border: '1px solid #d4af37', borderRadius: 2, fontSize: '0.8rem' }}

                      >

                        {DELIVERY_STATUSES.map((st) => (

                          <option key={st} value={st}>{st}</option>

                        ))}

                      </select>

                    </div>

                  </div>

                </div>

              ))

            )}

          </div>

        )}



        {/* TAB 2: MANAGE 80+ PRODUCTS */}

        {tab === 'products' && (

          <div style={{ display: 'grid', gap: 26 }}>

            {/* Add / Edit Form */}

            <form onSubmit={handleSaveProduct} style={{ background: '#fff', padding: 24, borderRadius: 4, border: '1px solid rgba(212,175,55,0.4)' }}>

              <h2 className="font-serif" style={{ fontSize: '1.6rem', color: '#042419', marginBottom: 14 }}>

                {editingId ? `Edit Jewellery Piece #${editingId}` : 'Add New Jewellery Piece'}

              </h2>

              <div className="grid-3" style={{ gap: 12, marginBottom: 12 }}>

                <input required placeholder="Product Name" value={prodForm.name} onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })} style={fieldStyle} />

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>

                  <select

                    value={prodForm.category}

                    onChange={(e) => setProdForm({ ...prodForm, category: e.target.value })}

                    style={fieldStyle}

                  >

                    {availableCategories.map((c) => <option key={c} value={c}>{c}</option>)}

                    <option value="__new__">+ Add New Category...</option>

                  </select>

                  {prodForm.category === '__new__' && (

                    <input

                      required

                      type="text"

                      placeholder="New category name (e.g. Anklets)"

                      value={customCategory}

                      onChange={(e) => setCustomCategory(e.target.value)}

                      style={fieldStyle}

                    />

                  )}

                </div>

                <input required type="number" placeholder="Price in INR" value={prodForm.price_inr} onChange={(e) => setProdForm({ ...prodForm, price_inr: e.target.value })} style={fieldStyle} />

              </div>



              <div className="grid-3" style={{ gap: 12, marginBottom: 12, alignItems: 'center' }}>

                <input required placeholder="Image URL (or upload below)" value={prodForm.image_url} onChange={(e) => setProdForm({ ...prodForm, image_url: e.target.value })} style={fieldStyle} />

                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '9px 12px', background: '#f2ece0', border: '1px solid #d4af37', borderRadius: 2, cursor: 'pointer', fontSize: '0.82rem', fontWeight: 600 }}>

                  <Upload size={15} /> {uploadingImg ? 'Uploading...' : 'Upload Photograph'}

                  <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} />

                </label>

                <input required type="number" placeholder="Stock Count" value={prodForm.stock} onChange={(e) => setProdForm({ ...prodForm, stock: e.target.value })} style={fieldStyle} />

              </div>



              <textarea required rows={2} placeholder="Product Description" value={prodForm.description} onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })} style={{ ...fieldStyle, marginBottom: 12 }} />



              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginBottom: 14, fontSize: '0.84rem' }}>

                <label><input type="checkbox" checked={prodForm.is_best_seller} onChange={(e) => setProdForm({ ...prodForm, is_best_seller: e.target.checked })} /> Best Seller</label>

                <label><input type="checkbox" checked={prodForm.is_new_arrival} onChange={(e) => setProdForm({ ...prodForm, is_new_arrival: e.target.checked })} /> New Arrival</label>

                <label><input type="checkbox" checked={prodForm.is_trending} onChange={(e) => setProdForm({ ...prodForm, is_trending: e.target.checked })} /> Trending</label>

                <label><input type="checkbox" checked={prodForm.is_exclusive} onChange={(e) => setProdForm({ ...prodForm, is_exclusive: e.target.checked })} /> Exclusive</label>

              </div>



              <div style={{ display: 'flex', gap: 10 }}>

                <button type="submit" className="btn-gold">

                  <Plus size={16} /> {editingId ? 'Save Changes' : 'Add Jewellery'}

                </button>

                {editingId && (

                  <button type="button" onClick={() => { setEditingId(null); setCustomCategory(''); }} className="btn-outline-gold" style={{ color: '#042419', borderColor: '#042419' }}>

                    Cancel Edit

                  </button>

                )}

              </div>

            </form>



            {/* Product Table */}

            <div style={{ background: '#fff', borderRadius: 4, border: '1px solid rgba(212,175,55,0.35)', overflowX: 'auto' }}>

              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>

                <thead>

                  <tr style={{ background: '#042419', color: '#f3e5ab', textAlign: 'left' }}>

                    <th style={{ padding: 12 }}>ID</th>

                    <th style={{ padding: 12 }}>Photo</th>

                    <th style={{ padding: 12 }}>Name</th>

                    <th style={{ padding: 12 }}>Category</th>

                    <th style={{ padding: 12 }}>Price</th>

                    <th style={{ padding: 12 }}>Stock</th>

                    <th style={{ padding: 12 }}>Actions</th>

                  </tr>

                </thead>

                <tbody>

                  {products.map((p) => (

                    <tr key={p.id} style={{ borderBottom: '1px solid #eee' }}>

                      <td style={{ padding: 10 }}>#{p.id}</td>

                      <td style={{ padding: 10 }}>

                        <img src={p.image_url} alt={p.name} style={{ width: 44, height: 44, objectFit: 'cover', borderRadius: 3 }} />

                      </td>

                      <td style={{ padding: 10, fontWeight: 600, color: '#042419' }}>{p.name}</td>

                      <td style={{ padding: 10 }}>{p.category}</td>

                      <td style={{ padding: 10, fontWeight: 700 }}>₹{p.price_inr.toLocaleString('en-IN')}</td>

                      <td style={{ padding: 10 }}>{p.stock}</td>

                      <td style={{ padding: 10, display: 'flex', gap: 8 }}>

                        <button onClick={() => handleEditClick(p)} style={{ padding: '5px 10px', background: '#042419', color: '#f3e5ab', border: 'none', borderRadius: 2, display: 'inline-flex', alignItems: 'center', gap: 4 }}>

                          <Edit3 size={13} /> Edit

                        </button>

                        <button onClick={() => handleDeleteProduct(p.id)} style={{ padding: '5px 10px', background: '#9a3b3b', color: '#fff', border: 'none', borderRadius: 2, display: 'inline-flex', alignItems: 'center', gap: 4 }}>

                          <Trash2 size={13} /> Delete

                        </button>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          </div>

        )}



        {/* TAB 3: COLLECTIONS & BANNERS */}

        {tab === 'collections' && (

          <div className="grid-2" style={{ gap: 26, alignItems: 'start' }}>

            <div style={{ background: '#fff', padding: 24, borderRadius: 4, border: '1px solid rgba(212,175,55,0.35)' }}>

              <h2 className="font-serif" style={{ fontSize: '1.6rem', color: '#042419', marginBottom: 14 }}>Add Collection</h2>

              <form onSubmit={handleAddCollection} style={{ display: 'grid', gap: 12 }}>

                <input required placeholder="Collection Name" value={colForm.name} onChange={(e) => setColForm({ ...colForm, name: e.target.value })} style={fieldStyle} />

                <input placeholder="Subtitle" value={colForm.subtitle} onChange={(e) => setColForm({ ...colForm, subtitle: e.target.value })} style={fieldStyle} />

                <textarea placeholder="Description" value={colForm.description} onChange={(e) => setColForm({ ...colForm, description: e.target.value })} style={fieldStyle} />

                <input placeholder="Cover Image URL" value={colForm.image_url} onChange={(e) => setColForm({ ...colForm, image_url: e.target.value })} style={fieldStyle} />

                <button type="submit" className="btn-gold">Add Collection</button>

              </form>

              <div style={{ marginTop: 20 }}>

                <h3 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: 8 }}>Active Collections ({collections.length})</h3>

                {collections.map((c) => (

                  <div key={c.id} style={{ padding: '8px 0', borderBottom: '1px solid #eee', fontSize: '0.85rem' }}>

                    <strong>{c.name}</strong> — {c.subtitle}

                  </div>

                ))}

              </div>

            </div>



            <div style={{ background: '#fff', padding: 24, borderRadius: 4, border: '1px solid rgba(212,175,55,0.35)' }}>

              <h2 className="font-serif" style={{ fontSize: '1.6rem', color: '#042419', marginBottom: 14 }}>Homepage Banners</h2>

              {banners.map((b) => (

                <div key={b.slot} style={{ marginBottom: 18, paddingBottom: 18, borderBottom: '1px solid #eee' }}>

                  <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: '#b68f22', marginBottom: 6 }}>Slot: {b.slot}</div>

                  <input

                    defaultValue={b.headline}

                    id={`headline-${b.slot}`}

                    style={{ ...fieldStyle, marginBottom: 8 }}

                  />

                  <input

                    defaultValue={b.subheadline}

                    id={`sub-${b.slot}`}

                    style={{ ...fieldStyle, marginBottom: 8 }}

                  />

                  <button

                    type="button"

                    onClick={() => {

                      const h = (document.getElementById(`headline-${b.slot}`) as HTMLInputElement).value;

                      const s = (document.getElementById(`sub-${b.slot}`) as HTMLInputElement).value;

                      handleUpdateBanner(b.slot, h, s);

                    }}

                    className="btn-emerald"

                    style={{ padding: '7px 14px', fontSize: '0.76rem' }}

                  >

                    Update {b.slot} Banner

                  </button>

                </div>

              ))}

            </div>

          </div>

        )}



        {/* TAB 4: SALES REPORTS */}

        {tab === 'reports' && (

          <div style={{ display: 'grid', gap: 24 }}>

            <div className="grid-4">

              <div style={statCardStyle}>

                <div style={{ fontSize: '0.75rem', color: '#5b6560' }}>CONFIRMED REVENUE</div>

                <div style={{ fontSize: '1.8rem', fontWeight: 700, color: '#042419' }}>₹{(orderStats.confirmed_revenue_inr || 0).toLocaleString('en-IN')}</div>

              </div>

              <div style={statCardStyle}>

                <div style={{ fontSize: '0.75rem', color: '#5b6560' }}>PENDING VERIFICATION</div>

                <div style={{ fontSize: '1.8rem', fontWeight: 700, color: '#b68f22' }}>₹{(orderStats.pending_revenue_inr || 0).toLocaleString('en-IN')}</div>

              </div>

              <div style={statCardStyle}>

                <div style={{ fontSize: '0.75rem', color: '#5b6560' }}>PAID / TOTAL ORDERS</div>

                <div style={{ fontSize: '1.8rem', fontWeight: 700, color: '#042419' }}>{orderStats.paid_orders || 0} / {orderStats.total_orders || 0}</div>

              </div>

              <div style={statCardStyle}>

                <div style={{ fontSize: '0.75rem', color: '#5b6560' }}>ACTIVE PRODUCTS</div>

                <div style={{ fontSize: '1.8rem', fontWeight: 700, color: '#042419' }}>{String(reports?.totalProducts || 0)}</div>

              </div>

            </div>



            <div style={{ background: '#fff', padding: 24, borderRadius: 4, border: '1px solid rgba(212,175,55,0.35)' }}>

              <h2 className="font-serif" style={{ fontSize: '1.5rem', color: '#042419', marginBottom: 14 }}>Category Inventory Breakdown</h2>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>

                {categoryBreakdown.map((c) => (

                  <div key={c.category} style={{ padding: 12, background: '#faf7f0', border: '1px solid rgba(212,175,55,0.25)', borderRadius: 3 }}>

                    <div style={{ fontWeight: 700, color: '#042419' }}>{c.category}</div>

                    <div style={{ fontSize: '0.82rem', color: '#5b6560' }}>{c.product_count} pieces • Avg ₹{c.avg_price_inr.toLocaleString('en-IN')}</div>

                  </div>

                ))}

              </div>

            </div>

          </div>

        )}

      </div>

    </div>

  );

}



const fieldStyle: React.CSSProperties = {

  width: '100%',

  padding: '10px 12px',

  border: '1px solid rgba(212,175,55,0.45)',

  borderRadius: 2,

  fontSize: '0.88rem',

  background: '#fff',

};



const statCardStyle: React.CSSProperties = {

  background: '#fff',

  padding: 20,

  borderRadius: 4,

  border: '1px solid rgba(212,175,55,0.35)',

};

