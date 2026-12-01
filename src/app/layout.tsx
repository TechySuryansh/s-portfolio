import type { Metadata } from 'next';
import '@fontsource-variable/dm-sans/wght.css';
import '@fontsource-variable/manrope/wght.css';
import './globals.css';
import { siteUrl } from '@/lib/site';

const title = 'Suryansh Singh · The Intelligence Lab';
const description = 'AI and software portfolio of Suryansh Singh. Explore agentic AI systems, customer retention, document search, and student wellness.';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  alternates: { canonical: '/' },
  title,
  description,
  openGraph: { title, description, type: 'website', locale: 'en_IN', images: [{ url: '/og.png', width: 1200, height: 630, alt: 'Suryansh Singh · The Intelligence Lab' }] },
  twitter: { card: 'summary_large_image', title, description, images: ['/og.png'] },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><a className="skip-link" href="#main">Skip to content</a>{children}</body></html>;
}
