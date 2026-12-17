import initSqlJs from 'sql.js';
type SqlJsDatabase = any;
type SqlValue = any;
import path from 'path';
import fs from 'fs';
import { PRODUCTS_SEED, COLLECTIONS_SEED } from './catalog-seed';
import { getSupabaseAdmin } from './supabase';
const DATA_DIR = process.env.VERCEL ? '/tmp/aurelia-data' : path.join(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'aurelia.db');
const WASM_PATH = path.join(process.cwd(), 'node_modules', 'sql.js', 'dist', 'sql-wasm.wasm');

export interface ProductRow {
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
  is_best_seller: number;
  is_new_arrival: number;
  is_trending: number;
  is_exclusive: number;
  created_at: string;
  updated_at: string;
}

    export function formatProduct(row: ProductRow) {
  return {
    ...row,
    is_best_seller: Boolean(row.is_best_seller),
    is_new_arrival: Boolean(row.is_new_arrival),
    is_trending: Boolean(row.is_trending),
    is_exclusive: Boolean(row.is_exclusive),
  };
}

const SYSTEM_BUCKET = 'aurelia-system';
const REMOTE_DB_KEY = 'aurelia.db';
let bucketEnsured = false;

async function ensureSystemBucket(supabase: NonNullable<ReturnType<typeof getSupabaseAdmin>>) {
  if (bucketEnsured) return;
  try {
    await supabase.storage.createBucket(SYSTEM_BUCKET, { public: false });
  } catch {
    // ignore if already exists
  }
  bucketEnsured = true;
}

class DbWrapper {
  private raw: SqlJsDatabase;
  private inTx = false;
  private pendingSync: Promise<void> = Promise.resolve();
  private lastSyncError: string | null = null;

  constructor(raw: SqlJsDatabase) {
    this.raw = raw;
  }

  save() {
    if (this.inTx) return;
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    const data = this.raw.export();
    const buf = Buffer.from(data);
    fs.writeFileSync(DB_PATH, buf);

    const supabase = getSupabaseAdmin();
    if (supabase && process.env.VERCEL) {
      this.pendingSync = this.pendingSync.then(async () => {
        try {
          await ensureSystemBucket(supabase);
          const { error } = await supabase.storage.from(SYSTEM_BUCKET).upload(REMOTE_DB_KEY, buf, {
            upsert: true,
            contentType: 'application/octet-stream',
            cacheControl: '0',
          });
          if (error) {
            console.error('Supabase DB sync upload failed:', error);
            this.lastSyncError = error.message || 'Upload failed';
          } else {
            this.lastSyncError = null;
          }
        } catch (err) {
          console.error('Supabase DB sync upload failed:', err);
          this.lastSyncError = err instanceof Error ? err.message : 'Upload failed';
        }
      });
    }
  }
  async flush() {
    await this.pendingSync;
    if (this.lastSyncError) {
      const msg = this.lastSyncError;
      this.lastSyncError = null;
      throw new Error(`Supabase sync error: ${msg}`);
    }
  }
  exec(sql: string) {
    this.raw.run(sql);
    this.save();
  }

  prepare(sql: string) {
    const self = this;
    const normalizeArgs = (args: unknown[]): SqlValue[] | Record<string, SqlValue> => {
      if (args.length === 1 && args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) {
        const obj: Record<string, SqlValue> = {};
        for (const [k, v] of Object.entries(args[0] as Record<string, unknown>)) {
          obj[`@${k}`] = (v === undefined ? null : v) as SqlValue;
        }
        return obj;
      }
      return args.map((v) => (v === undefined ? null : v) as SqlValue);
    };

    return {
      get(...args: unknown[]): any {
        const stmt = self.raw.prepare(sql);
        const bound = normalizeArgs(args);
        stmt.bind(bound);
        let row: Record<string, unknown> | undefined = undefined;
        if (stmt.step()) {
          row = stmt.getAsObject() as Record<string, unknown>;
        }
        stmt.free();
        return row;
      },
      all(...args: unknown[]): any[] {
        const stmt = self.raw.prepare(sql);
        const bound = normalizeArgs(args);
        stmt.bind(bound);
        const rows: Array<Record<string, unknown>> = [];
        while (stmt.step()) {
          rows.push(stmt.getAsObject() as Record<string, unknown>);
        }
        stmt.free();
        return rows;
      },
      run(...args: unknown[]): { changes: number; lastInsertRowid: number } {
        const stmt = self.raw.prepare(sql);
        const bound = normalizeArgs(args);
        stmt.bind(bound);
        stmt.step();
        stmt.free();
        const changes = self.raw.getRowsModified();
        const idRes = self.raw.exec('SELECT last_insert_rowid() as id');
        const lastId = idRes.length > 0 ? Number(idRes[0].values[0][0]) : 0;
        self.save();
        return { changes, lastInsertRowid: lastId };
      },
    };
  }

  transaction<T>(fn: () => T): () => T {
    return () => {
      this.inTx = true;
      this.raw.run('BEGIN TRANSACTION');
      try {
        const res = fn();
        this.raw.run('COMMIT');
        this.inTx = false;
        this.save();
        return res;
      } catch (err) {
        this.raw.run('ROLLBACK');
        this.inTx = false;
        throw err;
      }
    };
  }
}

let sqlPromise: ReturnType<typeof initSqlJs> | null = null;
let dbPromise: Promise<DbWrapper> | null = null;
let lastRemoteSync = 0;

function getSql() {
  if (!sqlPromise) {
    sqlPromise = initSqlJs({
      locateFile: (file: string) =>
        fs.existsSync(WASM_PATH)
          ? WASM_PATH
          : `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.12.0/${file}`,
    });
  }
  return sqlPromise;
}

export async function getDb(forceSync = false): Promise<DbWrapper> {
  const now = Date.now();
  if (!forceSync && dbPromise && (!process.env.VERCEL || !getSupabaseAdmin() || now - lastRemoteSync < 5000)) {
    return dbPromise;
  }
  dbPromise = (async () => {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    const SQL = await getSql();

    let fileBuf: Buffer | null = null;
    let remoteExistsOrUnknown = false;
    const supabase = getSupabaseAdmin();
    if (supabase && process.env.VERCEL) {
      try {
        await ensureSystemBucket(supabase);
       const supaUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim().replace(/\/+$/, '');
        const supaKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
        const res = await fetch(
          `${supaUrl}/storage/v1/object/authenticated/${SYSTEM_BUCKET}/${REMOTE_DB_KEY}?v=${Date.now()}`,
          {
            cache: 'no-store',
            headers: {
              Authorization: `Bearer ${supaKey}`,
              apikey: supaKey,
              'Cache-Control': 'no-cache',
            },
          }
        );
        if (res.ok) {
          remoteExistsOrUnknown = true;
          fileBuf = Buffer.from(await res.arrayBuffer());
          fs.writeFileSync(DB_PATH, fileBuf);
        } else if (res.status !== 404) {
          remoteExistsOrUnknown = true;
          throw new Error(`Supabase DB fetch returned ${res.status}`);
        }
      } catch (err) {
        console.error('Supabase DB sync download failed:', err);
        if (remoteExistsOrUnknown && !fs.existsSync(DB_PATH)) {
          dbPromise = null;
          throw err;
        }
      }
      lastRemoteSync = Date.now();
    }

    if (!fileBuf && fs.existsSync(DB_PATH)) {
      fileBuf = fs.readFileSync(DB_PATH);
    }

    const isFresh = !fileBuf;
    const raw = fileBuf ? new SQL.Database(fileBuf) : new SQL.Database();
    const db = new DbWrapper(raw);
    if (!isFresh) return db;
    db.exec(`
      CREATE TABLE IF NOT EXISTS admins (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL DEFAULT 'Aurelia Owner',
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'owner',
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS collections (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        slug TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        subtitle TEXT NOT NULL DEFAULT '',
        description TEXT NOT NULL DEFAULT '',
        image_url TEXT NOT NULL DEFAULT '',
        sort_order INTEGER NOT NULL DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        slug TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        collection_slug TEXT DEFAULT '',
        price_inr INTEGER NOT NULL,
        compare_at_inr INTEGER,
        description TEXT NOT NULL,
        material_note TEXT NOT NULL DEFAULT '',
        image_url TEXT NOT NULL,
        stock INTEGER NOT NULL DEFAULT 10,
        is_best_seller INTEGER NOT NULL DEFAULT 0,
        is_new_arrival INTEGER NOT NULL DEFAULT 0,
        is_trending INTEGER NOT NULL DEFAULT 0,
        is_exclusive INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS discount_codes (
        code TEXT PRIMARY KEY,
        type TEXT NOT NULL,
        value INTEGER NOT NULL,
        min_order_inr INTEGER NOT NULL DEFAULT 0,
        active INTEGER NOT NULL DEFAULT 1
      );

      CREATE TABLE IF NOT EXISTS banners (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        slot TEXT UNIQUE NOT NULL,
        headline TEXT NOT NULL,
        subheadline TEXT NOT NULL,
        cta_text TEXT NOT NULL DEFAULT 'SHOP NOW',
        cta_href TEXT NOT NULL DEFAULT '/shop',
        active INTEGER NOT NULL DEFAULT 1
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
        subtotal_inr INTEGER NOT NULL,
        discount_code TEXT,
        discount_inr INTEGER NOT NULL DEFAULT 0,
        shipping_inr INTEGER NOT NULL DEFAULT 0,
        total_inr INTEGER NOT NULL,
        payment_method TEXT NOT NULL DEFAULT 'PREPAID_UPI',
        payment_status TEXT NOT NULL DEFAULT 'PAYMENT VERIFICATION PENDING',
        order_status TEXT NOT NULL DEFAULT 'PAYMENT VERIFICATION PENDING',
        utr_number TEXT DEFAULT '',
        payment_notes TEXT DEFAULT '',
        verified_at TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS order_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id TEXT NOT NULL,
        product_id INTEGER NOT NULL,
        product_name TEXT NOT NULL,
        product_image TEXT NOT NULL,
        unit_price_inr INTEGER NOT NULL,
        quantity INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS inquiries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT DEFAULT '',
        subject TEXT NOT NULL,
        message TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
    `);

    seedInitialData(db);
    return db;
  })();
  return dbPromise;
}

function seedInitialData(db: DbWrapper) {
  const prodCount = Number((db.prepare('SELECT COUNT(*) as c FROM products').get() as { c: number }).c);
  if (prodCount === 0) {
    const insertProd = db.prepare(`
      INSERT INTO products (
        id, slug, name, category, collection_slug, price_inr, compare_at_inr,
        description, material_note, image_url, stock,
        is_best_seller, is_new_arrival, is_trending, is_exclusive
      ) VALUES (
        @id, @slug, @name, @category, @collection_slug, @price_inr, @compare_at_inr,
        @description, @material_note, @image_url, @stock,
        @is_best_seller, @is_new_arrival, @is_trending, @is_exclusive
      )
    `);
    const tx = db.transaction(() => {
      for (const p of PRODUCTS_SEED) {
        insertProd.run({
          ...p,
          is_best_seller: p.is_best_seller ? 1 : 0,
          is_new_arrival: p.is_new_arrival ? 1 : 0,
          is_trending: p.is_trending ? 1 : 0,
          is_exclusive: p.is_exclusive ? 1 : 0,
        });
      }
    });
    tx();
  }

  const colCount = Number((db.prepare('SELECT COUNT(*) as c FROM collections').get() as { c: number }).c);
  if (colCount === 0) {
    const insertCol = db.prepare(`
      INSERT INTO collections (slug, name, subtitle, description, image_url, sort_order)
      VALUES (@slug, @name, @subtitle, @description, @image_url, @sort_order)
    `);
    const tx = db.transaction(() => {
      for (const c of COLLECTIONS_SEED) insertCol.run(c);
    });
    tx();
  }

  const discCount = Number((db.prepare('SELECT COUNT(*) as c FROM discount_codes').get() as { c: number }).c);
  if (discCount === 0) {
    const insertDisc = db.prepare(`
      INSERT INTO discount_codes (code, type, value, min_order_inr, active)
      VALUES (?, ?, ?, ?, 1)
    `);
    insertDisc.run('AURELIA10', 'percent', 10, 1999);
    insertDisc.run('ROYAL500', 'flat', 500, 4999);
    insertDisc.run('BRIDAL15', 'percent', 15, 14999);
  }

  const bannerCount = Number((db.prepare('SELECT COUNT(*) as c FROM banners').get() as { c: number }).c);
  if (bannerCount === 0) {
    db.prepare(`
      INSERT INTO banners (slot, headline, subheadline, cta_text, cta_href, active)
      VALUES (?, ?, ?, ?, ?, 1)
    `).run('hero', 'AURELIA LUXURY', 'Elegance Is an Art. Wear It Beautifully.', 'SHOP NOW', '/shop');
    db.prepare(`
      INSERT INTO banners (slot, headline, subheadline, cta_text, cta_href, active)
      VALUES (?, ?, ?, ?, ?, 1)
    `).run(
      'announcement',
      'Complimentary Insured Pan-India Delivery on Orders Above ₹2,999 • Use Code AURELIA10 for 10% Off',
      'Prepaid UPI Verified Boutique Dispatch',
      'EXPLORE BRIDAL',
      '/shop?category=Bridal%20sets'
    );
  }
}
