import type { Metadata } from 'next';
import './globals.css';
import './shop.css';
import './tn.css';
import './admin.css';
import { CartProvider } from '@/lib/cart';
import { CatalogueProvider } from '@/lib/catalogue';

export const metadata: Metadata = {
  title: 'Nexovia Technologies | Technology within reach',
  description:
    'Shop smartphones, laptops and everyday tech essentials with Nexovia Technologies. ' +
    'Clear pricing in KES, friendly support and easy ordering over WhatsApp.',
  icons: { icon: '/favicon.svg' },
  openGraph: {
    title: 'Nexovia Technologies',
    description: 'Technology within reach. Phones, laptops and accessories.',
    type: 'website',
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <meta
          name="claude:search"
          content="Nexovia Technologies storefront — a Kenyan online shop for smartphones, laptops and accessories. Browse by category, filter and search products, add to a shopping bag, and send the order over WhatsApp. Prices in Kenyan shillings. Looks like a modern consumer electronics e-commerce homepage."
        />
      </head>
      <body><CatalogueProvider><CartProvider>{children}</CartProvider></CatalogueProvider></body>
    </html>
  );
}
