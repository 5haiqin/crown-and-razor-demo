import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { shopConfig } from './src/data/shopConfig.ts';

const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** Fills index.html (title, meta tags, schema.org data) from src/data/shopConfig.ts. */
function brandHtml(): Plugin {
  const { brand, seo, contact, address, hours, services, hero, currency } = shopConfig;
  const prices = services.map((s) => s.price);
  const ogImage = hero.image.src.includes('images.unsplash.com') ? `${hero.image.src}&w=1200` : hero.image.src;
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'BarberShop',
    name: `${brand.name}, ${brand.descriptor}`,
    slogan: brand.tagline,
    telephone: contact.phoneDial,
    image: ogImage,
    priceRange: `${currency.symbol}${Math.min(...prices)} – ${currency.symbol}${Math.max(...prices)}`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: `${address.line1}, ${address.line2}`,
      addressLocality: address.city,
      addressRegion: address.state,
      postalCode: address.pincode,
      addressCountry: address.countryCode,
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: WEEKDAYS.filter((_, i) => !(hours.closedDays as number[]).includes(i)),
        opens: hours.opens,
        closes: hours.closes,
      },
    ],
  };
  const tokens: Record<string, string> = {
    __SEO_TITLE__: escapeHtml(seo.title),
    __SEO_DESCRIPTION__: escapeHtml(seo.description),
    __THEME_COLOR__: escapeHtml(seo.themeColor),
    __OG_IMAGE__: escapeHtml(ogImage),
    __STRUCTURED_DATA__: JSON.stringify(structuredData).replace(/</g, '\\u003c'),
  };
  return {
    name: 'crown-razor:brand-html',
    transformIndexHtml: {
      order: 'pre',
      handler: (html) => Object.entries(tokens).reduce((out, [token, value]) => out.split(token).join(value), html),
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  // Relative asset paths: the built site works from any folder or sub-path.
  base: './',
  plugins: [react(), tailwindcss(), brandHtml()],
  server: {
    port: 5173,
  },
});
