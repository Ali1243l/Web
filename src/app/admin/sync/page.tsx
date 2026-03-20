/* eslint-disable @next/next/no-img-element */
'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { supabaseSource } from '@/lib/supabase-source'
import { Download, CheckCircle2, RefreshCw, Loader2, Gamepad2, AlertCircle } from 'lucide-react'

type Product = {
  id: string
  name: string
  description: string
  price: number
  image_url: string
  category?: string
  source_id?: string
}

export default function SyncProductsPage() {
  const [sourceProducts, setSourceProducts] = useState<Product[]>([])
  const [localProducts, setLocalProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [importingId, setImportingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    try {
      setLoading(true)
      setError(null)

      // جلب المنتجات من القاعدة الأم
      const { data: sourceData, error: sourceError } = await supabaseSource
        .from('products')
        .select('*')
      
      if (sourceError) throw sourceError
      setSourceProducts(sourceData || [])

      // جلب المنتجات من القاعدة المحلية
      const { data: localData, error: localError } = await supabase
        .from('products')
        .select('*')

      if (localError) throw localError
      setLocalProducts(localData || [])

    } catch (err: unknown) {
      setError('فشل في جلب البيانات: ' + (err instanceof Error ? err.message : String(err)))
    } finally {
      setLoading(false)
    }
  }

  const handleImport = async (product: Product) => {
    try {
      setImportingId(product.id)
      
      // التجهيز للإدراج محلياً (إزالة الـ ID الأصلي ليأخذ ID جديد أو نستخدمه نفسه)
      // الأفضل إنشاء ID جديد محلياً وربط الـ source_id بالـ ID القديم لسهولة التتبع
      const newProduct = {
        name: product.name || 'بدون اسم',
        description: product.description || '',
        price: product.price || 0,
        image_url: product.image_url || '',
        source_id: product.id, // ربط المنتج بمصدره
        is_hidden: true // افتراضياً مخفي حتى يقوم المدير بتفعيله
      }

      const { error: insertError } = await supabase
        .from('products')
        .insert([newProduct])

      if (insertError) throw insertError

      // تحديث الحالة محلياً بدون إعادة تحميل الصفحة
      setLocalProducts([...localProducts, { ...newProduct, id: 'temp' } as Product])
    } catch (err: unknown) {
      alert('حدث خطأ أثناء الاستيراد: ' + (err instanceof Error ? err.message : String(err)))
    } finally {
      setImportingId(null)
    }
  }

  // دالة للتحقق هل المنتج مستورد مسبقاً أم لا
  const isImported = (sourceId: string) => {
    return localProducts.some(p => p.source_id === sourceId || p.id === sourceId)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-white/10 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">استيراد المنتجات (المزامنة)</h1>
          <p className="mt-2 text-muted-foreground">اجلب أحدث الألعاب من قاعدة البيانات المركزية إلى متجرك بنقرة واحدة.</p>
        </div>
        <button
          onClick={fetchProducts}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg bg-secondary px-4 py-2 text-sm font-medium hover:bg-secondary/80 transition-colors"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          تحديث القائمة
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg bg-destructive/10 p-4 text-destructive border border-destructive/20">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {sourceProducts.map((product) => {
            const imported = isImported(product.id)

            return (
              <div key={product.id} className="flex flex-col overflow-hidden rounded-2xl bg-secondary/30 border border-white/5 transition-all hover:border-white/10 hover:bg-secondary/50">
                <div className="relative h-48 w-full bg-secondary/80">
                  {product.image_url ? (
                    <img src={product.image_url} alt={product.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <Gamepad2 className="h-12 w-12 text-muted-foreground/50" />
                    </div>
                  )}
                  {imported && (
                    <div className="absolute top-2 right-2 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-400 border border-emerald-500/20 backdrop-blur-md">
                      تم الاستيراد المسبق
                    </div>
                  )}
                </div>
                
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h3 className="font-bold text-lg mb-1">{product.name}</h3>
                    <p className="text-emerald-400 font-bold mb-3">{product.price} د.ع</p>
                    <p className="text-sm text-muted-foreground line-clamp-2">{product.description}</p>
                  </div>
                  
                  <div className="mt-5">
                    {imported ? (
                      <button disabled className="w-full flex items-center justify-center gap-2 rounded-lg bg-emerald-500/10 px-4 py-2.5 text-sm font-bold text-emerald-500 border border-emerald-500/20">
                        <CheckCircle2 className="h-4 w-4" />
                        موجود في متجرك
                      </button>
                    ) : (
                      <button
                        onClick={() => handleImport(product)}
                        disabled={importingId === product.id}
                        className="w-full flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground shadow-lg transition-all hover:bg-blue-600 disabled:opacity-50"
                      >
                        {importingId === product.id ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" /> جاري السحب...
                          </>
                        ) : (
                          <>
                            <Download className="h-4 w-4" /> استيراد للمتجر
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}

          {sourceProducts.length === 0 && !error && (
            <div className="col-span-full py-12 text-center text-muted-foreground">
              لا توجد منتجات في القاعدة المركزية المحددة.
            </div>
          )}
        </div>
      )}
    </div>
  )
}
