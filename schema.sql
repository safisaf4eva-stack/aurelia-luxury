-- AURELIA LUXURY - Supabase PostgreSQL Schema & RLS Policies
-- Run this in your Supabase SQL Editor before deploying with NEXT_PUBLIC_SUPABASE_URL

CREATE TABLE IF NOT EXISTS admins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL DEFAULT 'Aurelia Owner',
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'owner' CHECK (role IN ('owner')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS collections (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  collection_slug TEXT DEFAULT '',
  price_inr INT NOT NULL CHECK (price_inr >= 0),
  compare_at_inr INT,
  description TEXT NOT NULL,
  material_note TEXT NOT NULL DEFAULT 'Handcrafted artisanal fashion & demi-fine jewellery',
  image_url TEXT NOT NULL,
  stock INT NOT NULL DEFAULT 10,
  is_best_seller BOOLEAN NOT NULL DEFAULT FALSE,
  is_new_arrival BOOLEAN NOT NULL DEFAULT FALSE,
  is_trending BOOLEAN NOT NULL DEFAULT FALSE,
  is_exclusive BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS discount_codes (
  code TEXT PRIMARY KEY,
  type TEXT NOT NULL CHECK (type IN ('percent', 'flat')),
  value INT NOT NULL,
  min_order_inr INT NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS banners (
  id SERIAL PRIMARY KEY,
  slot TEXT UNIQUE NOT NULL,
  headline TEXT NOT NULL,
  subheadline TEXT NOT NULL,
  cta_text TEXT NOT NULL DEFAULT 'SHOP NOW',
  cta_href TEXT NOT NULL DEFAULT '/shop',
  active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  shipping_address TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  pincode TEXT NOT NULL,
  subtotal_inr INT NOT NULL,
  discount_code TEXT,
  discount_inr INT NOT NULL DEFAULT 0,
  shipping_inr INT NOT NULL DEFAULT 0,
  total_inr INT NOT NULL,
  payment_method TEXT NOT NULL DEFAULT 'PREPAID_UPI',
  payment_status TEXT NOT NULL DEFAULT 'PAYMENT VERIFICATION PENDING'
    CHECK (payment_status IN ('PAYMENT VERIFICATION PENDING', 'PAID', 'PAYMENT REJECTED')),
  order_status TEXT NOT NULL DEFAULT 'PAYMENT VERIFICATION PENDING'
    CHECK (order_status IN ('PAYMENT VERIFICATION PENDING', 'CONFIRMED', 'PROCESSING', 'PACKED', 'SHIPPED', 'OUT FOR DELIVERY', 'DELIVERED', 'CANCELLED')),
  utr_number TEXT DEFAULT '',
  payment_notes TEXT DEFAULT '',
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_items (
  id SERIAL PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id INT NOT NULL,
  product_name TEXT NOT NULL,
  product_image TEXT NOT NULL,
  unit_price_inr INT NOT NULL,
  quantity INT NOT NULL CHECK (quantity > 0)
);

CREATE TABLE IF NOT EXISTS inquiries (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT DEFAULT '',
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE discount_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE inquiries ENABLE ROW LEVEL SECURITY;

-- Public read access for storefront catalog only
CREATE POLICY "Public read products" ON products FOR SELECT USING (true);
CREATE POLICY "Public read collections" ON collections FOR SELECT USING (true);
CREATE POLICY "Public read active banners" ON banners FOR SELECT USING (active = true);

-- All mutations and order/admin reads go through server-side Next.js API routes using SERVICE_ROLE_KEY
-- Storage Bucket for product images:
-- INSERT INTO storage.buckets (id, name, public) VALUES ('product-images', 'product-images', true) ON CONFLICT DO NOTHING;
