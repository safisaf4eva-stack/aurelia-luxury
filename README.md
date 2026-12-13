# AURELIA LUXURY — Full-Stack Luxury Jewellery E-Commerce Platform

**Tagline:** *"Where Elegance Meets Timeless Beauty."*

## Key Features Implemented
- **Exact Brand Assets:** Uses the uploaded official Aurelia Luxury logo (`public/images/aurelia-logo.png`) in header, homepage, checkout, footer, and favicon, plus the exact Navi UPI QR code (`public/images/upi-qr.jpeg`) untouched and scannable.
- **80 Unique Jewellery Listings:** All 80 products across 13 categories (`Necklaces`, `Pendant sets`, `Earrings`, `Jhumkas`, `Rings`, `Bracelets`, `Bangles`, `Bridal sets`, `Pearl jewellery`, `Emerald jewellery`, `Diamond-look jewellery`, `Daily wear jewellery`, `Party wear jewellery`) with 80 distinct verified photographs.
- **Live Persistent Cart & Promo Codes:** Add, remove, change quantities, apply discount codes (`AURELIA10`, `ROYAL500`, `BRIDAL15`), and persist across reloads.
- **Prepaid UPI Payment & Verification Security:**
  - UPI ID: `9840607865@apl` with Copy UPI ID, Download QR, and `upi://pay` intent link.
  - UTR submission saves orders strictly as `PAYMENT VERIFICATION PENDING` (never auto-approved).
  - Includes HMAC-SHA256 signed webhook endpoint (`/api/payment/webhook`) for automated gateway confirmation when configured.
- **WhatsApp Concierge (`+919941102781`):** Floating WhatsApp icon + pre-filled checkout confirmation message.
- **Private Owner Admin Dashboard (`/admin` & `/admin/login`):**
  - One-time secure owner account setup (`/api/admin/setup`) with `bcryptjs` password hashing and `HttpOnly` JWT cookies.
  - Role-based backend protection (`requireOwner`) on all `/api/admin/*` endpoints.
  - Full product CRUD, photo upload, order & UPI verification (Approve/Reject), delivery status updates, collections, banners, and sales reports.

## Local Run
```bash
npm install
npm run dev
# Visit http://localhost:3000
# Owner Setup / Login: http://localhost:3000/admin/login
```

## Supabase + Vercel / Render Deployment
1. Create a Supabase project and run `supabase/schema.sql` in the Supabase SQL Editor.
2. Create a public Storage bucket named `product-images` in Supabase Storage.
3. Set `JWT_SECRET`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` in your hosting environment variables.
4. Deploy to Vercel (`vercel --prod`) or Render/Railway (`npm run build && npm start`).
5. Visit `/admin/login` once to create your private Owner account.
