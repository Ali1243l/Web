/* eslint-disable @next/next/no-img-element */
'use client'

import { useState, useEffect } from 'react'
import { useCart } from '@/context/CartContext'
import { supabase } from '@/lib/supabase'
import { User } from '@supabase/supabase-js'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Trash2, AlertCircle, CheckCircle2, Upload, Gamepad2, CreditCard, ShoppingCart, Loader2 } from 'lucide-react'
import { useSettings } from '@/lib/SettingsContext'

// Cart page with Stripe and Manual payment options
export default function CartPage() {
  const { cart, removeFromCart, clearCart, totalPrice } = useCart()
  const { formatPrice, t } = useSettings()
  const [user, setUser] = useState<User | null>(null)
  const [receipt, setReceipt] = useState<File | null>(null)
  const [contactInfo, setContactInfo] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const router = useRouter()

  useEffect(() => {
    async function getUser() {
      const { data: { session } } = await supabase.auth.getSession()
      setUser(session?.user ?? null)
    }
    getUser()
  }, [])

  const [isStripeLoading, setIsStripeLoading] = useState(false)

  const handleStripeCheckout = async () => {
    if (!user) {
      router.push('/login')
      return
    }

    try {
      setIsStripeLoading(true)
      setError(null)

      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          items: cart,
          userId: user.id,
          email: user.email,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'حدث خطأ أثناء الاتصال ببوابة الدفع')
      }

      if (data.url) {
        window.location.href = data.url
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'حدث خطأ غير متوقع')
      setIsStripeLoading(false)
    }
  }

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) {
      router.push('/login')
      return
    }
    if (cart.length === 0) return
    if (!receipt) {
      setError('يرجى إرفاق صورة وصل التحويل لإتمام الطلب.')
      return
    }
    if (!contactInfo.trim()) {
      setError('يرجى إدخال يوزر التليجرام أو رقم الهاتف لكي نتمكن من التواصل معك.')
      return
    }

    setLoading(true)
    setError(null)

    try {
      // 1. Upload receipt image
      const fileExt = receipt.name.split('.').pop()
      const fileName = `${user.id}-${Math.random()}.${fileExt}`
      const { error: uploadError } = await supabase.storage
        .from('receipts')
        .upload(fileName, receipt)

      if (uploadError) throw uploadError

      const { data: { publicUrl } } = supabase.storage
        .from('receipts')
        .getPublicUrl(fileName)

      // 2. Insert orders for each item
      const orders = cart.map(item => ({
        user_id: user.id,
        product_id: item.product_id,
        receipt_image_url: publicUrl,
        contact_info: contactInfo.trim(),
        status: 'pending'
      }))

      const { error: dbError } = await supabase.from('orders').insert(orders)
      
      if (dbError) throw dbError

      setSuccess(true)
      clearCart()
      
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t('common.error'))
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center px-4 py-12">
        <div className="w-full max-w-md space-y-6 rounded-2xl bg-secondary/30 p-10 text-center shadow-2xl border border-white/5">
          <CheckCircle2 className="mx-auto h-20 w-20 text-emerald-500" />
          <h2 className="text-3xl font-bold text-foreground">{t('cart.success.title')}</h2>
          <p className="text-muted-foreground">
            {t('cart.success.desc')}
          </p>
          <div className="pt-4">
            <Link href="/" className="inline-flex w-full items-center justify-center rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:bg-blue-600">
              {t('cart.success.cta')}
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="relative min-h-screen bg-background pb-20">
      {/* Background glowing effects */}
      <div className="absolute top-0 right-0 -z-10 h-[600px] w-[600px] rounded-full bg-primary/10 blur-[150px] mix-blend-screen opacity-50" />
      <div className="absolute bottom-0 left-0 -z-10 h-[500px] w-[500px] rounded-full bg-purple-500/10 blur-[120px] mix-blend-screen opacity-50" />

      <div className="container relative z-10 mx-auto px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-12 flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/20 text-primary shadow-lg shadow-primary/20">
            <ShoppingCart className="h-6 w-6" />
          </div>
          <h1 className="text-4xl font-black tracking-tight text-foreground sm:text-5xl">{t('cart.title')}</h1>
        </div>
      
      {cart.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-[3rem] border border-dashed border-white/10 bg-secondary/10 backdrop-blur-sm p-20 text-center shadow-2xl transition-all duration-500 hover:border-white/20 hover:bg-secondary/20">
          <div className="mb-6 rounded-full bg-background/50 p-6 shadow-inner border border-white/5">
            <ShoppingCart className="h-20 w-20 text-primary/40 animate-pulse" />
          </div>
          <h2 className="mb-3 text-3xl font-extrabold text-foreground">{t('cart.empty.title')}</h2>
          <p className="mb-10 text-lg text-muted-foreground max-w-md">{t('cart.empty.desc')}</p>
          <Link href="/products" className="group relative flex items-center justify-center gap-3 rounded-full bg-primary px-10 py-4 text-lg font-bold text-white shadow-[0_0_20px_rgba(59,130,246,0.3)] transition-all hover:bg-blue-600 hover:shadow-[0_0_30px_rgba(59,130,246,0.5)] hover:-translate-y-1 overflow-hidden">
            <span className="relative z-10">{t('cart.empty.cta')}</span>
            <div className="absolute inset-0 h-full w-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Cart Items */}
          <div className="lg:col-span-7 xl:col-span-8">
            <div className="flex flex-col gap-6">
              {cart.map((item) => (
                <div key={item.product_id} className="group flex flex-col sm:flex-row items-center gap-6 rounded-[2rem] bg-secondary/20 p-4 border border-white/5 backdrop-blur-md transition-all duration-300 hover:bg-secondary/40 hover:-translate-y-1 hover:shadow-xl hover:border-white/10">
                  <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-2xl bg-background/50 shadow-inner flex items-center justify-center border border-white/5">
                    {item.image_url ? (
                      <img src={item.image_url} alt={item.name} className="max-h-full max-w-full object-contain p-2 transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-3 drop-shadow-lg" />
                    ) : (
                      <Gamepad2 className="h-10 w-10 text-muted-foreground/30" />
                    )}
                  </div>
                  <div className="flex flex-1 flex-col justify-center sm:justify-start text-center sm:text-right">
                    <h3 className="text-2xl font-bold mb-2 text-foreground transition-colors group-hover:text-primary">{item.name}</h3>
                    <div className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">{formatPrice(item.price)}</div>
                  </div>
                  <div className="sm:px-4">
                    <button
                      onClick={() => removeFromCart(item.product_id)}
                      className="flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10 text-red-400 transition-all duration-300 hover:bg-red-500 hover:text-white hover:shadow-[0_0_15px_rgba(239,68,68,0.5)] hover:scale-110"
                      title="إزالة من السلة"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Checkout Form */}
          <div className="lg:col-span-5 xl:col-span-4">
            <div className="sticky top-28 overflow-hidden rounded-[2.5rem] bg-background/60 p-8 sm:p-10 border border-white/10 shadow-[0_0_40px_rgba(0,0,0,0.3)] backdrop-blur-2xl">
              {/* Decorative top gradient */}
              <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-primary via-accent to-purple-500" />
              
              <h3 className="mb-8 text-2xl font-black flex items-center gap-3">
                <div className="rounded-xl bg-primary/20 p-2 text-primary">
                  <CreditCard className="h-6 w-6" />
                </div>
                {t('cart.summary.title')}
              </h3>
              
              <div className="mb-8 rounded-2xl bg-secondary/20 p-6 border border-white/5">
                <div className="flex items-center justify-between">
                  <span className="text-lg font-medium text-muted-foreground">{t('cart.summary.total')}</span>
                  <span className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">{formatPrice(totalPrice)}</span>
                </div>
              </div>

              {!user ? (
                <div className="text-center rounded-2xl bg-secondary/20 p-8 border border-white/5">
                  <AlertCircle className="mx-auto mb-4 h-12 w-12 text-yellow-500 opacity-80" />
                  <p className="mb-6 text-lg font-medium text-muted-foreground">{t('cart.login_required')}</p>
                  <Link href="/login" className="flex w-full items-center justify-center rounded-full bg-primary px-6 py-4 font-bold text-primary-foreground transition-all hover:bg-blue-600 shadow-[0_0_20px_rgba(59,130,246,0.3)] hover:shadow-[0_0_30px_rgba(59,130,246,0.5)] hover:-translate-y-1">
                    {t('cart.login_cta')}
                  </Link>
                </div>
              ) : (
                <div className="space-y-8">
                  {error && (
                    <div className="flex items-center gap-3 rounded-2xl bg-destructive/10 p-4 text-sm font-medium text-destructive border border-destructive/20 animate-in fade-in slide-in-from-top-2">
                      <AlertCircle className="h-6 w-6 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  {/* Primary Payment Method: Stripe */}
                  <div className="rounded-3xl bg-indigo-500/10 border border-indigo-500/20 p-6 sm:p-8 relative overflow-hidden">
                    <div className="absolute top-0 right-0 -z-10 h-32 w-32 rounded-full bg-indigo-500/20 blur-[50px]" />
                    
                    <h4 className="text-xl font-black text-indigo-400 mb-3 flex items-center gap-3">
                      <CreditCard className="h-7 w-7" />
                      الدفع الإلكتروني المباشر
                    </h4>
                    <p className="text-base text-indigo-200/70 mb-6 leading-relaxed">
                      ادفع بأمان وسرعة باستخدام بطاقتك المصرفية. ندعم جميع البطاقات العراقية والعالمية 
                      <strong className="text-indigo-300 font-bold mx-1">(ماستر كارد الرافدين، بطاقة زين كاش، النخيل، Qi Card وغيرها)</strong>.
                    </p>
                    
                    <button
                      type="button"
                      onClick={handleStripeCheckout}
                      disabled={isStripeLoading}
                      className="relative group flex w-full items-center justify-center gap-3 rounded-2xl bg-indigo-600 px-8 py-5 text-lg font-bold text-white shadow-[0_0_20px_rgba(79,70,229,0.4)] transition-all duration-300 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-[0_0_30px_rgba(79,70,229,0.6)] hover:-translate-y-1 overflow-hidden"
                    >
                      {!isStripeLoading && <div className="absolute inset-0 h-full w-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]" />}
                      <span className="relative z-10 flex items-center gap-2">
                         {isStripeLoading ? (
                           <><Loader2 className="h-6 w-6 animate-spin" /> جاري التحويل لبوابة الدفع...</>
                         ) : (
                           <><CreditCard className="h-6 w-6" /> ادفع الآن بالبطاقة</>
                         )}
                      </span>
                    </button>
                  </div>

                  <div className="relative flex items-center py-2">
                    <div className="flex-grow border-t border-white/5"></div>
                    <span className="flex-shrink-0 mx-4 text-muted-foreground/60 text-sm font-bold">أو عبر التحويل اليدوي</span>
                    <div className="flex-grow border-t border-white/5"></div>
                  </div>

                  {/* Secondary Payment Method: Manual Transfer */}
                  <form onSubmit={handleCheckout} className="space-y-6 rounded-3xl bg-secondary/10 border border-white/5 p-6 sm:p-8">
                    <h4 className="text-lg font-bold text-foreground mb-2 flex items-center gap-2">
                      <Upload className="h-5 w-5 text-primary" />
                      تحويل رصيد (زين كاش، آسيا حوالة)
                    </h4>
                    <p className="text-sm text-muted-foreground mb-6">قم بتحويل المبلغ المطلوب ثم أرفق صورة الوصل هنا.</p>

                    <div className="space-y-3">
                      <label className="block text-sm font-bold text-foreground">
                        {t('cart.receipt.label')}
                      </label>
                      <div className="relative flex w-full items-center justify-center">
                        <label htmlFor="receipt-upload" className="group flex h-32 w-full cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-white/10 bg-background/50 transition-all duration-300 hover:bg-secondary/30 hover:border-primary/50">
                          <div className="flex flex-col items-center justify-center pb-6 pt-5 text-center">
                            <div className="mb-3 rounded-full bg-secondary p-2 shadow-inner border border-white/5 group-hover:scale-110 transition-transform">
                              <Upload className={`h-5 w-5 ${receipt ? 'text-emerald-400' : 'text-primary/70'}`} />
                            </div>
                            {!receipt ? (
                              <p className="mb-1 text-xs text-muted-foreground font-medium">
                                <span className="font-bold text-primary group-hover:underline">{t('cart.receipt.upload')}</span> {t('cart.receipt.or_drag')}
                              </p>
                            ) : (
                              <div className="animate-in fade-in zoom-in duration-300">
                                <p className="text-xs text-emerald-400 font-bold mb-1">تم إرفاق الملف بنجاح</p>
                                <p className="text-[10px] text-muted-foreground truncate max-w-[150px] bg-background/80 px-2 py-1 rounded-md">{receipt.name}</p>
                              </div>
                            )}
                          </div>
                          <input 
                            id="receipt-upload" 
                            type="file" 
                            accept="image/*" 
                            className="hidden" 
                            onChange={(e) => {
                              if (e.target.files && e.target.files.length > 0) {
                                setReceipt(e.target.files[0])
                              }
                            }}
                          />
                        </label>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <label htmlFor="contact" className="block text-sm font-bold text-foreground">
                        طريقة التواصل (يوزر تليجرام أو رقم هاتف)
                      </label>
                      <input
                        id="contact"
                        type="text"
                        className="w-full rounded-xl border border-white/5 bg-background/50 px-4 py-3 text-sm text-foreground placeholder-muted-foreground transition-colors focus:border-primary/50 focus:outline-none focus:ring-1 focus:ring-primary/50"
                        placeholder="@username / 07XXXXXXXXX"
                        value={contactInfo}
                        onChange={(e) => setContactInfo(e.target.value)}
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={loading || !receipt}
                      className="relative group flex w-full items-center justify-center gap-2 rounded-xl bg-secondary px-8 py-4 text-sm font-bold text-foreground transition-all duration-300 hover:bg-secondary/80 disabled:opacity-50 disabled:cursor-not-allowed border border-white/5"
                    >
                      <span className="relative z-10 flex items-center gap-2">
                         {loading ? (
                           <><Loader2 className="h-5 w-5 animate-spin" /> {t('cart.checkout.loading')}</>
                         ) : (
                           <><CheckCircle2 className="h-5 w-5" /> إرسال طلب الشراء (يدوي)</>
                         )}
                      </span>
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  </div>
  )
}
