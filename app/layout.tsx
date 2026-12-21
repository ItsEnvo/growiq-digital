import type { Metadata, Viewport } from 'next'
import './globals.css'

const description =
  'GrowIQ builds AI workers for small service businesses: the front desk, the follow-up, the admin, for a fraction of what it costs to hire a person. Custom builds scoped on a call.'

export const metadata: Metadata = {
  metadataBase: new URL('https://growiq.digital'),
  title: 'GrowIQ Digital | AI workers for service businesses',
  description,
  openGraph: {
    title: 'GrowIQ Digital | AI workers for service businesses',
    description,
    url: 'https://growiq.digital',
    siteName: 'GrowIQ Digital',
    type: 'website',
  },
}

export const viewport: Viewport = {
  themeColor: '#050810',
  width: 'device-width',
  initialScale: 1,
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'GrowIQ Digital',
  url: 'https://growiq.digital',
  description,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Playfair+Display:wght@400;700;800;900&display=swap" rel="stylesheet" />
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body>{children}</body>
    </html>
  )
}
