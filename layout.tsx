import type { Metadata } from 'next';
import './globals.css';
import { StoreProvider } from '@/context/StoreContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import WhatsAppFloat from '@/components/WhatsAppFloat';

export const metadata: Metadata = {
  title: 'AURELIA LUXURY | Where Elegance Meets Timeless Beauty',
  description:
    'Aurelia Luxury — Exclusive emerald-green & gold-toned heirloom jewellery boutique. Necklaces, Bridal Sets, Jhumkas, Rings, Bracelets, Pearl & Emerald collections.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <StoreProvider>
          <Navbar />
          <main style={{ minHeight: '70vh' }}>{children}</main>
          <Footer />
          <CartDrawer />
          <WhatsAppFloat />
        </StoreProvider>
      </body>
    </html>
  );
}
