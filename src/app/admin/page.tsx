'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { ShoppingBag, Gamepad2, Key, Users, Loader2 } from 'lucide-react'

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalProducts: 0,
    totalCodes: 0,
    totalUsers: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchStats() {
      // Since supabase count queries are fast, we can run them in parallel
      const [
        { count: ordersCount },
        { count: productsCount },
        { count: codesCount },
        { count: usersCount },
      ] = await Promise.all([
        supabase.from('orders').select('*', { count: 'exact', head: true }),
        supabase.from('products').select('*', { count: 'exact', head: true }),
        supabase.from('inventory_codes').select('*', { count: 'exact', head: true }),
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
      ])

      setStats({
        totalOrders: ordersCount || 0,
        totalProducts: productsCount || 0,
        totalCodes: codesCount || 0,
        totalUsers: usersCount || 0,
      })
      setLoading(false)
    }

    fetchStats()
  }, [])

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  const statCards = [
    { title: 'إجمالي الطلبات', value: stats.totalOrders, icon: ShoppingBag, color: 'text-blue-400', bg: 'bg-blue-400/10' },
    { title: 'المنتجات والألعاب', value: stats.totalProducts, icon: Gamepad2, color: 'text-purple-400', bg: 'bg-purple-400/10' },
    { title: 'الأكواد المتاحة/المباعة', value: stats.totalCodes, icon: Key, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
    { title: 'المستخدمين المسجلين', value: stats.totalUsers, icon: Users, color: 'text-amber-400', bg: 'bg-amber-400/10' },
  ]

  return (
    <div>
      <h1 className="mb-8 text-3xl font-extrabold text-foreground">نظرة عامة</h1>
      
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat, idx) => (
          <div key={idx} className="flex items-center gap-4 rounded-xl border border-white/5 bg-secondary/30 p-6 shadow-lg transition-transform hover:-translate-y-1 hover:bg-secondary/50">
            <div className={`rounded-full ${stat.bg} p-4 text-primary`}>
              <stat.icon className={`h-8 w-8 ${stat.color}`} />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
              <h3 className="text-3xl font-bold text-foreground">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-12 rounded-2xl border border-white/5 bg-secondary/30 p-8 text-center">
        <h2 className="mb-4 text-2xl font-bold">مرحباً بك في مركز التحكم</h2>
        <p className="mx-auto max-w-2xl text-muted-foreground">
          من هنا يمكنك إدراج ألعاب جديدة، إضافة أكواد رقمية لها، ومراجعة طلبات المستخدمين وحوالات الدفع للموافقة عليها أو رفضها بكل سهولة.
        </p>
      </div>
    </div>
  )
}
