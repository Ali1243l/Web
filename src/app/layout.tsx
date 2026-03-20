import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Navbar from '@/components/Navbar'
import { CartProvider } from '@/context/CartContext'
import { SettingsProvider } from '@/lib/SettingsContext'
import BlockGuard from '@/components/BlockGuard'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Ludex Store - متجر الألعاب الرقمية',
  description: 'أفضل متجر لشراء الألعاب والمنتجات الرقمية بأمان وسرعة',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ar" dir="rtl" className="dark">
      <body className={`${inter.className} min-h-screen bg-background text-foreground flex flex-col`}>
        <SettingsProvider>
          <CartProvider>
            <BlockGuard>
              <Navbar />
              <main className="flex-1">
                {children}
              </main>

              {/* Floating Contact Button */}
              <a 
                href="https://wa.me/9640000000000" 
                target="_blank" 
                rel="noreferrer" 
                className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 text-white shadow-[0_0_20px_rgba(16,185,129,0.5)] transition-all hover:-translate-y-1 hover:scale-110 hover:bg-emerald-600 hover:shadow-[0_0_30px_rgba(16,185,129,0.7)]" 
                title="تواصل معنا"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>
              </a>
            </BlockGuard>
          </CartProvider>
        </SettingsProvider>
      </body>
    </html>
  )
}
