/* eslint-disable @next/next/no-img-element */
'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { User as UserIcon, Package, Clock, CheckCircle2, XCircle, Gamepad2, Copy, Check, Trophy, Wallet } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useSettings } from '@/lib/SettingsContext'
import { User } from '@supabase/supabase-js'

type Profile = {
  id: string
  full_name: string
  role: 'admin' | 'user'
  total_spent: number
  level: string
  avatar_url: string
  created_at: string
}

type Order = {
  id: string
  created_at: string
  status: 'pending' | 'completed' | 'rejected'
  receipt_image_url: string
  product: {
    name: string
    price: number
    image_url: string
  }
  code?: {
    code: string
  }
}

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [copiedCode, setCopiedCode] = useState<string | null>(null)
  const router = useRouter()
  const { t } = useSettings()

  useEffect(() => {
    async function loadProfile() {
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session) {
        router.push('/login')
        return
      }
      
      setUser(session.user)

      // Fetch Profile info
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single()
        
      if (profileData) setProfile(profileData)

      // Fetch Orders with nested product and (attempted) code
      const { data: ordersData } = await supabase
        .from('orders')
        .select(`
          id, created_at, status, receipt_image_url,
          product:products(name, price, image_url),
          code:inventory_codes(code)
        `)
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false })

      if (ordersData) {
        setOrders(ordersData as unknown as Order[])
      }
      
      setLoading(false)
    }

    loadProfile()
  }, [router])

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopiedCode(text)
    setTimeout(() => setCopiedCode(null), 2000)
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  const getLevelColor = (level?: string | null) => {
    switch(level) {
      case 'Diamond': return 'from-cyan-400 to-blue-500 text-cyan-400 shadow-cyan-500/20'
      case 'Platinum': return 'from-slate-300 to-slate-500 text-slate-300 shadow-slate-500/20'
      case 'Gold': return 'from-yellow-400 to-yellow-600 text-yellow-400 shadow-yellow-500/20'
      case 'Silver': return 'from-gray-300 to-gray-400 text-gray-300 shadow-gray-400/20'
      case 'Bronze': return 'from-amber-600 to-amber-800 text-amber-600 shadow-amber-600/20'
      default: return 'from-zinc-400 to-zinc-600 text-zinc-400 shadow-zinc-500/20'
    }
  }

  const getLevelArabic = (level?: string | null) => {
    switch(level) {
      case 'Diamond': return 'ماسي (Diamond)'
      case 'Platinum': return 'بلاتيني (Platinum)'
      case 'Gold': return 'ذهبي (Gold)'
      case 'Silver': return 'فضي (Silver)'
      case 'Bronze': return 'برونزي (Bronze)'
      default: return 'عضو جديد'
    }
  }

  return (
    <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-8">
      {/* Profile Header & Stats */}
      <div className="mb-10 flex flex-col lg:flex-row gap-6 border-b border-white/10 pb-10">
        <div className="flex flex-1 items-center gap-6">
          <div className="flex h-24 w-24 shrink-0 overflow-hidden items-center justify-center rounded-full bg-primary/20 text-primary border-2 border-primary/30 shadow-lg">
            {profile?.avatar_url ? (
              <img src={profile.avatar_url} alt="Profile" className="h-full w-full object-cover" />
            ) : (
              <UserIcon className="h-12 w-12" />
            )}
          </div>
          <div>
            <h1 className="text-3xl font-bold text-foreground">{profile?.full_name || 'مستخدم Ludex'}</h1>
            <p className="text-muted-foreground">{user?.email}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <span className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold shadow-lg bg-gradient-to-r bg-clip-text text-transparent",
                getLevelColor(profile?.level).split(' ').slice(0, 2).join(' '),
                `border border-${getLevelColor(profile?.level).split('-')[1]}/30`
              )}>
                <Trophy className={cn("h-3.5 w-3.5", getLevelColor(profile?.level).split(' ').find(c => c.startsWith('text-')))} />
                <span className={getLevelColor(profile?.level).split(' ').find(c => c.startsWith('text-'))}>{getLevelArabic(profile?.level)}</span>
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4 lg:ml-auto">
          <div className="flex w-full sm:w-auto items-center gap-4 rounded-xl border border-white/5 bg-secondary/30 px-6 py-4">
            <div className="rounded-full bg-emerald-500/10 p-3 text-emerald-500">
              <Wallet className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">{t('profile.total_spent')}</p>
              <p className="text-xl font-bold text-foreground">{profile?.total_spent || 0} د.ع</p>
            </div>
          </div>
          {profile?.role === 'admin' && (
            <Link href="/admin" className="w-full sm:w-auto text-center rounded-xl bg-accent px-6 py-5 font-semibold text-white hover:bg-purple-600 transition-colors shadow-[0_0_15px_rgba(139,92,246,0.5)]">
              {t('profile.admin_panel')}
            </Link>
          )}
          <Link href="/profile/settings" className="w-full sm:w-auto text-center rounded-xl bg-primary/20 text-primary px-6 py-5 font-semibold hover:bg-primary/30 transition-colors">
            {t('profile.settings')}
          </Link>
        </div>
      </div>

      <div className="space-y-8">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Package className="h-6 w-6 text-primary" />
          {t('profile.orders')}
        </h2>

        {orders.length === 0 ? (
          <div className="rounded-2xl border border-white/5 bg-secondary/30 p-12 text-center">
            <Gamepad2 className="mx-auto mb-4 h-12 w-12 text-muted-foreground/50" />
            <h3 className="mb-2 text-xl font-medium text-foreground">{t('profile.no_orders')}</h3>
            <p className="mb-6 text-muted-foreground">{t('profile.no_orders_desc')}</p>
            <Link href="/products" className="inline-flex rounded-lg bg-primary px-6 py-2 text-sm font-semibold text-primary-foreground hover:bg-blue-600">
              {t('cart.empty.cta')}
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {orders.map((order) => (
              <div key={order.id} className="flex flex-col overflow-hidden rounded-2xl border border-white/5 bg-secondary/30 transition-all hover:border-white/10 hover:bg-secondary/40">
                <div className="flex items-center gap-4 border-b border-white/5 bg-background/50 p-4">
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-secondary">
                    {order.product?.image_url ? (
                      <img src={order.product.image_url} alt={order.product?.name} className="h-full w-full object-cover" />
                    ) : (
                      <Gamepad2 className="m-auto h-full w-8 text-muted-foreground/30" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-foreground line-clamp-1">{order.product?.name}</h3>
                    <p className="text-sm font-medium text-emerald-400">{order.product?.price} د.ع</p>
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">{t('profile.status')}</span>
                    {order.status === 'pending' && <span className="flex items-center gap-1 font-medium text-yellow-400"><Clock className="h-4 w-4" /> قيد المراجعة</span>}
                    {order.status === 'completed' && <span className="flex items-center gap-1 font-medium text-emerald-400"><CheckCircle2 className="h-4 w-4" /> مكتمل</span>}
                    {order.status === 'rejected' && <span className="flex items-center gap-1 font-medium text-red-500"><XCircle className="h-4 w-4" /> مرفوض</span>}
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">{t('profile.date')}</span>
                    <span className="text-foreground">{new Date(order.created_at).toLocaleDateString('ar-IQ')}</span>
                  </div>

                  {order.status === 'completed' && (
                    <div className="mt-4 rounded-xl border border-primary/20 bg-primary/5 p-4">
                      <p className="mb-2 text-xs text-muted-foreground">{t('profile.code_label')}</p>
                      {order.code?.code ? (
                        <div className="flex items-center justify-between gap-2 rounded-lg bg-background p-3 font-mono text-lg font-bold tracking-wider text-primary shadow-inner border border-white/5">
                          <span className="truncate">{order.code.code}</span>
                          <button 
                            onClick={() => copyToClipboard(order.code!.code)}
                            className="rounded-md p-2 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
                            title="نسخ الكود"
                          >
                            {copiedCode === order.code.code ? <Check className="h-5 w-5 text-emerald-400" /> : <Copy className="h-5 w-5" />}
                          </button>
                        </div>
                      ) : (
                        <div className="text-sm text-yellow-500">تم التسليم ولكن الكود محجوب (تتطلب مراجعة الصلاحيات).</div>
                      )}
                    </div>
                  )}

                  {order.status === 'rejected' && (
                    <div className="mt-2 text-sm text-red-400">
                      تم رفض طلبك لعدم تطابق بيانات الدفع أو الصورة. يرجى التواصل مع الدعم أو المحاولة مرة أخرى.
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
