import type { Metadata } from 'next'
import { Space_Grotesk, JetBrains_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { DynamicFavicon } from '@/components/dynamic-favicon'
import { SmoothScroller } from '@/components/smooth-scroller'
import { IdentityCursor } from '@/components/identity-cursor'
import { MotionPreferences } from '@/components/motion-preferences'
import { SCROLL, Z_INDEX } from '@/lib/constants'
import './globals.css'

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
  weight: ['300', '400', '500', '600', '700'],
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
  weight: ['300', '400', '500'],
})

export const metadata: Metadata = {
  // Resolves the generated link-preview image (app/opengraph-image.tsx) to an
  // absolute URL, which LinkedIn, Slack and X require.
  metadataBase: new URL('https://shamza31.vercel.app'),
  title: 'Hamza Shaikh - SRE / Infrastructure Engineer',
  description:
    'Site reliability and infrastructure engineer. I keep production systems observable, quick to recover, and cheap to run. M.Sc. Computer Science (Distributed Systems and Software Engineering), RPTU Kaiserslautern.',
  generator: 'Next.js',
  keywords: [
    'SRE',
    'Infrastructure',
    'DevOps',
    'Distributed Systems',
    'Observability',
    'Prometheus',
    'Chaos Engineering',
    'Go',
    'Python',
  ],
  authors: [{ name: 'Hamza Shaikh' }],
  icons: {
    icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }],
  },
  openGraph: {
    title: 'Hamza Shaikh - SRE / Infrastructure Engineer',
    description:
      'Site reliability and infrastructure engineer. I keep production systems observable, quick to recover, and cheap to run.',
    type: 'website',
  },
  // Large image card so X shows the preview picture, not a small thumbnail.
  twitter: {
    card: 'summary_large_image',
  },
  other: {
    'x-system': 'ENCOM-OS-12',
    'x-grid-sector': '7-G',
    'x-clearance': 'FLYNN',
  },
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${jetbrainsMono.variable} bg-background`}
      // The page colour lives on <html> (painted as the canvas). <body> stays
      // transparent: an opaque body paints over the z-index:-1 Grid layers.
      style={{ scrollPaddingTop: `${SCROLL.headerOffset}px`, backgroundColor: '#05070A' }}
    >
      <body className="font-sans antialiased min-h-screen">
        {/* The server HTML starts hidden, ready for the power-on sequence. With
            no JavaScript to run it, show everything. */}
        <noscript>
          <style>{`[style*="opacity:0;"],[style$="opacity:0"]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        <SmoothScroller />
        <IdentityCursor />
        <DynamicFavicon />
        <MotionPreferences>{children}</MotionPreferences>

        <footer className="pointer-events-none fixed bottom-5 right-6" style={{ zIndex: Z_INDEX.footer }}>
          <span className="end-of-line">
            END OF LINE<span className="footer-cursor">_</span>
          </span>
        </footer>

        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}