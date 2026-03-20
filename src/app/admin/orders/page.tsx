/* eslint-disable @next/next/no-img-element */
'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { Loader2, Check, X, ExternalLink, Image as ImageIcon } from 'lucide-react'

type Order = {
  id: string
  created_at: string
  status: 'pending' | 'completed' | 'rejected'
  receipt_image_url: string
  product_id: string
  user_id: string
  contact_info: string
  product: { name: string; price: number }
  user_profile?: { full_name: string }
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)

  async function fetchOrders() {
    // Fetch orders with product details and user profiles
    const { data: ordersData } = await supabase
      .from('orders')
      .select(`
        *,
        product:products(name, price),
        user_profile:profiles!user_id(full_name)
      `)
      .order('created_at', { ascending: false })

    // Also fetch auth users for email if needed, but for simplicity we show profile name
    if (ordersData) {
      setOrders(ordersData as unknown as Order[])
    }
    setLoading(false)
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchOrders()
  }, [])

  const handleApprove = async (orderId: string, productId: string, productPrice?: number) => {
    if (!confirm('هل تأكدت من وصول مبلغ التحويل بنجاح؟\nسيتم تسليم الكود للعميل والحصول على نقاط XP له.')) return

    try {
      // 1. Find available code
      const { data: codeData, error: codeError } = await supabase
        .from('inventory_codes')
        .select('id')
        .eq('product_id', productId)
        .eq('status', 'available')
        .limit(1)
        .single()

      if (codeError || !codeData) {
        alert('❌ لا يوجد كود متاح لهذا المنتج! يرجى إضافة أكواد للمخزون أولاً.')
        return
      }

      // 2. Mark code as sold
      await supabase.from('inventory_codes').update({ status: 'sold' }).eq('id', codeData.id)

      // 3. Mark order as completed
      await supabase.from('orders').update({
        status: 'completed',
        assigned_code_id: codeData.id
      }).eq('id', orderId)

      // 4. Add XP (Amount spent) to the user total via custom RPC function
      if (productPrice && productPrice > 0) {
        await supabase.rpc('approve_order_and_add_xp', {
          p_order_id: orderId,
          p_product_price: productPrice
        })
      }

      alert('✅ تمت الموافقة التسليم بنجاح وتم إضافة الرصيد لرتبة العميل!')
      fetchOrders()
    } catch (err: unknown) {
      alert('حدث خطأ: ' + (err instanceof Error ? err.message : String(err)))
    }
  }

  const handleReject = async (orderId: string) => {
    if (!confirm('هل أنت متأكد من رفض هذا الطلب؟ (صورة غير صحيحة، لم يصل التحويل)')) return

    await supabase.from('orders').update({ status: 'rejected' }).eq('id', orderId)
    fetchOrders()
  }

  if (loading && orders.length === 0) {
    return <div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-white/10 pb-6">
        <h1 className="text-3xl font-bold text-foreground">مراجعة الطلبات</h1>
        <p className="mt-2 text-muted-foreground">راجع صور الوصولات المرسلة من العملاء لتأكيد الطلبات تلقائياً.</p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {orders.length === 0 ? (
          <div className="rounded-xl border border-white/5 bg-secondary/30 p-12 text-center text-muted-foreground">
            لا توجد طلبات مسجلة في الوقت الحالي.
          </div>
        ) : (
          orders.map((order) => (
            <div key={order.id} className="flex flex-col overflow-hidden rounded-xl border border-white/10 bg-secondary/30 shadow-xl lg:flex-row">
              {/* Receipt Image */}
              <div className="relative aspect-video w-full shrink-0 bg-background lg:w-72 lg:aspect-auto border-b lg:border-b-0 lg:border-l border-white/5">
                {order.receipt_image_url ? (
                  <a href={order.receipt_image_url} target="_blank" rel="noreferrer" className="group block h-full w-full">
                    <img src={order.receipt_image_url} alt="Receipt" className="h-full w-full object-cover transition-transform group-hover:scale-105" />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                      <ExternalLink className="h-8 w-8 text-white" />
                    </div>
                  </a>
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-muted-foreground"><ImageIcon className="h-8 w-8" /></div>
                )}
              </div>

              {/* Order Info */}
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h3 className="text-xl font-bold text-foreground">{order.product?.name}</h3>
                      <p className="text-sm font-medium text-emerald-400">{order.product?.price} د.ع</p>
                    </div>
                    <div>
                      {order.status === 'pending' && <span className="rounded-full bg-yellow-500/20 px-3 py-1 text-xs font-medium text-yellow-400 border border-yellow-500/20">قيد المراجعة</span>}
                      {order.status === 'completed' && <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-medium text-emerald-400 border border-emerald-500/20">مكتمل ومُسلم</span>}
                      {order.status === 'rejected' && <span className="rounded-full bg-red-500/20 px-3 py-1 text-xs font-medium text-red-400 border border-red-500/20">مرفوض</span>}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
                    <div><span className="font-semibold text-foreground">العميل:</span> {order.user_profile?.full_name || 'مستخدم غير معروف'}</div>
                    <div><span className="font-semibold text-foreground">طريقة التواصل:</span> {order.contact_info || 'غير متوفر'}</div>
                    <div><span className="font-semibold text-foreground">التاريخ:</span> {new Date(order.created_at).toLocaleString('ar-IQ')}</div>
                    <div className="text-xs opacity-50 font-mono">ID: {order.id}</div>
                  </div>
                </div>

                {order.status === 'pending' && (
                  <div className="mt-6 flex gap-3 pt-6 border-t border-white/5">
                    <button
                      onClick={() => handleApprove(order.id, order.product_id, order.product?.price)}
                      className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 font-bold text-white shadow-lg shadow-emerald-500/20 hover:bg-emerald-600 transition-colors"
                    >
                      <Check className="h-5 w-5" />
                      الموافقة وتحديث الرتبة والتسليم
                    </button>
                    <button
                      onClick={() => handleReject(order.id)}
                      className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-destructive px-4 py-2 font-bold text-white shadow-lg shadow-destructive/20 hover:bg-red-600 transition-colors"
                    >
                      <X className="h-5 w-5" />
                      رفض الطلب
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
