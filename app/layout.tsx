import type { Metadata } from 'next'
import { Inter, Playfair_Display } from 'next/font/google'
import { Toaster } from 'react-hot-toast'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'MARKET — Premium oglasi Srbija',
    template: '%s | MARKET',
  },
  description: 'Kupujte i prodajte retke knjige, stripove, satove, antikvitete i kolekcionarske predmete u Srbiji.',
  keywords: ['oglasi', 'antikviteti', 'knjige', 'satovi', 'stripovi', 'kolekcionarstvo', 'Srbija'],
  openGraph: {
    type: 'website',
    locale: 'sr_RS',
    url: process.env.NEXT_PUBLIC_APP_URL,
    siteName: 'MARKET',
    title: 'MARKET — Premium oglasi Srbija',
    description: 'Kupujte i prodajte retke knjige, stripove, satove, antikvitete i kolekcionarske predmete.',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="sr" className={`${inter.variable} ${playfair.variable}`}>
      <body className="min-h-screen bg-white font-sans antialiased">
        {children}
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#1a1a1a',
              color: '#fff',
              borderRadius: '8px',
              fontSize: '14px',
            },
            success: {
              iconTheme: {
                primary: '#c99a1e',
                secondary: '#fff',
              },
            },
          }}
        />
      </body>
    </html>
  )
}
