'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import { LayoutDashboard, Gamepad2, Key, ShoppingBag, Loader2, ArrowRight, Users, Settings, Download } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null)
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    async function checkAdmin() {
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session) {
        router.push('/login')
        return
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', session.user.id)
        .single()

      if (profile?.role === 'admin') {
        setIsAdmin(true)
      } else {
        router.push('/')
      }
    }

    checkAdmin()
  }, [router])

  if (isAdmin === null) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    )
  }

  const menuItems = [
    { name: 'لوحة التحكم', href: '/admin', icon: LayoutDashboard },
    { name: 'الطلبات', href: '/admin/orders', icon: ShoppingBag },
    { name: 'المنتجات', href: '/admin/products', icon: Gamepad2 },
    { name: 'استيراد المنتجات', href: '/admin/sync', icon: Download },
    { name: 'المخزون والأكواد', href: '/admin/inventory', icon: Key },
    { name: 'الأعضاء', href: '/admin/users', icon: Users },
    { name: 'الإعدادات العامة', href: '/admin/settings', icon: Settings },
  ]

  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col md:flex-row min-h-[calc(100vh-4rem)]">
      {/* Sidebar */}
      <aside className="w-full md:w-64 shrink-0 border-l border-white/10 bg-secondary/20 p-6 shadow-xl backdrop-blur-sm">
        <h2 className="mb-8 text-xl font-bold tracking-tight text-foreground">الإدارة العامة</h2>
        <nav className="space-y-2">
          {menuItems.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors hover:bg-white/10",
                  isActive ? "bg-primary text-primary-foreground shadow-lg shadow-blue-500/20" : "text-muted-foreground"
                )}
              >
                <item.icon className="h-5 w-5" />
                {item.name}
              </Link>
            )
          })}
        </nav>
        
        <div className="mt-12 border-t border-white/10 pt-6">
          <Link href="/" className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-muted-foreground hover:bg-white/10 transition-colors">
            <ArrowRight className="h-5 w-5" />
            العودة للمتجر
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-x-hidden p-6 sm:p-10">
        {children}
      </main>
    </div>
  )
}
