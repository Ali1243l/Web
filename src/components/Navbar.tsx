'use client'

import Link from 'next/link'
import { ShoppingCart, User, LogIn, Menu, X, Gamepad2, Search } from 'lucide-react'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter, usePathname } from 'next/navigation'
import { useCart } from '@/context/CartContext'
import { useSettings } from '@/lib/SettingsContext'
import { cn } from '@/lib/utils'
import { User as SupabaseUser } from '@supabase/supabase-js'

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [user, setUser] = useState<SupabaseUser | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const router = useRouter()
  const pathname = usePathname()
  const { cart } = useCart()
  const { t } = useSettings()

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      setUser(session?.user ?? null)
    }
    checkUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)

    return () => {
      subscription.unsubscribe()
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchQuery)}`)
      setIsMenuOpen(false)
    }
  }

  return (
    <nav className={cn(
      "sticky top-0 z-50 w-full transition-all duration-300",
      isScrolled ? "bg-background/80 backdrop-blur-xl border-b border-white/5 shadow-lg shadow-black/20" : "bg-transparent border-b border-transparent pt-2"
    )}>
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className={cn("flex items-center justify-between transition-all duration-300 gap-4", isScrolled ? "h-16" : "h-20")}>
          
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link href="/" className="group flex items-center gap-2 transition-transform duration-300 hover:scale-105">
              <div className="rounded-xl bg-primary/20 p-2 text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                <Gamepad2 className="h-6 w-6" />
              </div>
              <span className="hidden sm:block bg-gradient-to-r from-primary to-accent bg-clip-text text-xl font-bold text-transparent">
                Ludex
              </span>
            </Link>
          </div>

          {/* Search Bar (Center) */}
          <div className="flex-1 max-w-md mx-auto hidden md:block">
            <form onSubmit={handleSearch} className="relative w-full group">
              <div className="relative flex items-center w-full h-10 rounded-full border border-white/10 bg-secondary/30 focus-within:bg-secondary/50 focus-within:border-primary/50 overflow-hidden transition-all">
                <div className="pl-4 pr-3 text-muted-foreground group-focus-within:text-primary">
                  <Search className="h-4 w-4" />
                </div>
                <input
                  type="text"
                  placeholder="ابحث عن لعبة (مثال: FC 24)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground pr-4"
                />
              </div>
            </form>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-1">
            <Link href="/products?category=pc" className="px-3 py-2 rounded-full text-sm font-semibold text-muted-foreground hover:bg-white/5 hover:text-primary transition-all">
              ألعاب الحاسبة
            </Link>
            <Link href="/products?category=console" className="px-3 py-2 rounded-full text-sm font-semibold text-muted-foreground hover:bg-white/5 hover:text-primary transition-all">
              ألعاب كونسول
            </Link>
            <Link href="/products?category=subscriptions" className="px-3 py-2 rounded-full text-sm font-semibold text-muted-foreground hover:bg-white/5 hover:text-primary transition-all">
              اشتراكات
            </Link>
          </div>

          {/* Desktop User Section */}
          <div className="hidden md:flex items-center gap-4 ml-4">
            <Link href="/cart" className={cn("relative flex items-center gap-2 px-3 py-2 rounded-full text-sm font-semibold transition-all hover:bg-white/5", pathname === '/cart' ? "text-primary" : "text-muted-foreground hover:text-primary")}>
              <ShoppingCart className="h-5 w-5" />
              {cart.length > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-[10px] font-bold text-white shadow-sm">
                  {cart.length}
                </span>
              )}
            </Link>

            {user ? (
              <Link href="/profile" className="flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-sm font-medium text-primary hover:bg-primary/20 transition-all">
                <User className="h-4 w-4" />
                <span>خيارات حسابي</span>
              </Link>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login" className="flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-white/5 hover:text-primary transition-all">
                  <LogIn className="h-4 w-4" />
                  <span>{t('nav.login')}</span>
                </Link>
                <Link href="/signup" className="rounded-full bg-primary px-4 py-2 text-sm font-bold text-primary-foreground hover:bg-blue-600 transition-all shadow-md shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-0.5">
                  {t('auth.signup.link')}
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Actions: Cart & Menu */}
          <div className="flex items-center md:hidden gap-3">
            <Link href="/cart" className="relative p-2 text-muted-foreground hover:text-primary">
              <ShoppingCart className="h-5 w-5" />
              {cart.length > 0 && (
                <span className="absolute top-0 right-0 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-[10px] font-bold text-white shadow-sm">
                  {cart.length}
                </span>
              )}
            </Link>
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              type="button"
              className="inline-flex items-center justify-center rounded-md p-2 text-muted-foreground hover:bg-white/10 hover:text-foreground focus:outline-none"
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <div className={cn("md:hidden overflow-hidden transition-all duration-300 ease-in-out bg-background/95 backdrop-blur-xl border-b border-white/5", isMenuOpen ? "max-h-[500px] border-b opacity-100" : "max-h-0 border-transparent opacity-0")}>
        <div className="px-4 py-4">
          <form onSubmit={handleSearch} className="relative mb-4">
            <div className="relative flex items-center w-full h-12 rounded-xl border border-white/10 bg-secondary/30 focus-within:bg-secondary/50 focus-within:border-primary/50 overflow-hidden transition-all">
              <div className="pl-4 pr-3 text-muted-foreground">
                <Search className="h-5 w-5" />
              </div>
              <input
                type="text"
                placeholder="ابحث عن لعبة (مثال: FC 24)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground pr-4"
              />
            </div>
          </form>

          <div className="space-y-1 mb-4">
            <Link href="/products?category=pc" onClick={() => setIsMenuOpen(false)} className="block rounded-xl px-4 py-3 text-base font-medium text-foreground hover:bg-white/5 transition-colors">
              ألعاب الحاسبة
            </Link>
            <Link href="/products?category=console" onClick={() => setIsMenuOpen(false)} className="block rounded-xl px-4 py-3 text-base font-medium text-foreground hover:bg-white/5 transition-colors">
              ألعاب كونسول
            </Link>
            <Link href="/products?category=subscriptions" onClick={() => setIsMenuOpen(false)} className="block rounded-xl px-4 py-3 text-base font-medium text-foreground hover:bg-white/5 transition-colors">
              اشتراكات
            </Link>
          </div>
          
          <div className="my-4 border-t border-white/10" />
            
          {user ? (
            <Link href="/profile" onClick={() => setIsMenuOpen(false)} className="flex items-center justify-center gap-2 rounded-xl bg-primary/20 text-primary px-4 py-3 text-base font-bold hover:bg-primary/30 w-full">
              <User className="h-5 w-5" />
              <span>خيارات حسابي</span>
            </Link>
          ) : (
            <div className="flex flex-col gap-3">
              <Link href="/login" onClick={() => setIsMenuOpen(false)} className="flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-base font-medium text-foreground hover:bg-white/5">
                <LogIn className="h-5 w-5" />
                <span>{t('nav.login')}</span>
              </Link>
              <Link href="/signup" onClick={() => setIsMenuOpen(false)} className="flex items-center justify-center rounded-xl bg-primary px-4 py-3 text-base font-semibold text-primary-foreground hover:bg-blue-600 shadow-lg shadow-primary/20">
                {t('auth.signup.link')}
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}
