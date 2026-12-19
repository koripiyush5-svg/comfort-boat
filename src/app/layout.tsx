import type { Metadata } from 'next';
import { Barlow_Condensed, Pinyon_Script, Cormorant_Garamond, Inter } from 'next/font/google';
import './globals.css';

const barlowCondensed = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['100', '200', '300', '400'],
  variable: '--font-barlow-condensed',
  display: 'swap',
});

const pinyonScript = Pinyon_Script({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-pinyon-script',
  display: 'swap',
});

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Comfort Boat — Luxury Wedding Seating Planner',
  description:
    'A romantic, cinematic 3D wedding seating planner designed to craft effortless, joyful seating arrangements for your celebration.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${barlowCondensed.variable} ${pinyonScript.variable} ${cormorant.variable} ${inter.variable}`}
    >
      <body className="font-sans antialiased bg-ivory text-plum selection:bg-baby/60 selection:text-plum">
        {children}
      </body>
    </html>
  );
}
