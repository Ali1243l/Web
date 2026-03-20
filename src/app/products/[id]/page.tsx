/* eslint-disable @next/next/no-img-element */
'use client'

import { useEffect, useState, use } from 'react'
import { supabase } from '@/lib/supabase'
import { ShoppingCart, AlertCircle, Loader2, Gamepad2, Info, ArrowRight, Check, SparklesIcon } from 'lucide-react'
import Link from 'next/link'
import { useCart } from '@/context/CartContext'
import { useSettings } from '@/lib/SettingsContext'

type Product = {
  id: string
  name: string
  description: string
  price: number
  image_url: string
  is_manual_delivery?: boolean
}

export default function ProductDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const [product, setProduct] = useState<Product | null>(null)
  const [stock, setStock] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [added, setAdded] = useState(false)
  const { addToCart } = useCart()
  const { formatPrice, t } = useSettings()
  
  // Unwrapping params for Next.js 15+ constraints (if applicable)
  const resolvedParams = use(params)

  useEffect(() => {
    async function fetchProduct() {
      if (!resolvedParams?.id) return

      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', resolvedParams.id)
        .eq('is_hidden', false)
        .single()

      if (error) {
        setError(t('common.error'))
        console.error(error)
      } else {
        setProduct(data)
        // Fetch available stock
        const { data: stockData } = await supabase.rpc('get_available_stock', { p_product_id: resolvedParams.id })
        setStock(stockData !== null ? stockData : 0)
      }
      setLoading(false)
    }

    fetchProduct()
  }, [resolvedParams?.id, t])

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4">
        <div className="mb-6 flex items-center gap-2 rounded-lg bg-destructive/10 p-4 text-destructive border border-destructive/20 text-center text-lg">
          <AlertCircle className="h-6 w-6 shrink-0" />
          <span>{error || t('common.error')}</span>
        </div>
        <Link href="/products" className="flex items-center gap-2 text-primary hover:text-blue-400">
          <ArrowRight className="h-4 w-4 rtl:rotate-0 ltr:rotate-180" />
          {t('product.back')}
        </Link>
      </div>
    )
  }

  return (
    <div className="relative min-h-screen bg-background">
      {/* Background glowing effects */}
      <div className="absolute top-0 left-1/2 -z-10 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-primary/20 blur-[120px] mix-blend-screen opacity-50" />
      
      <div className="container relative z-10 mx-auto px-4 py-12 sm:px-6 lg:px-8">
        <Link href="/products" className="mb-10 inline-flex items-center gap-2 rounded-full bg-secondary/50 px-4 py-2 text-sm font-medium text-muted-foreground backdrop-blur-md transition-all hover:bg-white/10 hover:text-foreground group border border-white/5">
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:rotate-0 ltr:rotate-180 rtl:group-hover:translate-x-1 ltr:group-hover:-translate-x-1" /> {t('product.back')}
        </Link>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16 items-center">
        {/* الصورة */}
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[3rem] bg-secondary/10 border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)] p-8 flex items-center justify-center backdrop-blur-xl group">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-purple-500/5 opacity-50" />
          
          {/* Product Type Badge Overlay */}
          <div className="absolute top-6 right-6 z-20 flex items-center gap-2 rounded-full bg-background/80 backdrop-blur-xl px-4 py-2 text-sm font-bold border border-white/10 shadow-2xl">
            {product.is_manual_delivery ? (
              <>
                <span className="flex h-2.5 w-2.5 rounded-full bg-yellow-400 shadow-[0_0_10px_rgba(250,204,21,0.8)] animate-pulse" />
                <span className="text-yellow-400">شحن يدوي</span>
              </>
            ) : (
              <>
                <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)] animate-pulse" />
                <span className="text-emerald-400">كود فوري</span>
              </>
            )}
          </div>

          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.name}
              className="relative z-10 max-h-full max-w-full object-contain drop-shadow-[0_20px_30px_rgba(0,0,0,0.6)] transition-all duration-700 ease-out group-hover:scale-105 group-hover:-translate-y-2"
            />
          ) : (
            <div className="relative z-10 flex h-full flex-col items-center justify-center text-muted-foreground">
              <Gamepad2 className="mb-4 h-20 w-20 opacity-20" />
              <span className="text-lg font-medium">{t('products.no_image')}</span>
            </div>
          )}
          
          {/* Bottom Reflection */}
          <div className="absolute bottom-0 left-1/2 h-1/3 w-3/4 -translate-x-1/2 bg-gradient-to-t from-primary/20 to-transparent blur-3xl" />
        </div>

        {/* تفاصيل المنتج */}
        <div className="flex flex-col justify-center space-y-8">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-1.5 text-sm font-semibold text-primary shadow-sm backdrop-blur-sm">
              <SparklesIcon className="h-4 w-4" />
              {product.is_manual_delivery ? 'يتم الشحن والربط يدوياً لحسابك' : t('product.digital_code')}
            </div>

            <h1 className="text-4xl font-black tracking-tight sm:text-5xl md:text-6xl text-foreground leading-[1.1]">
              {product.name}
            </h1>
          </div>
          
          <div className="flex items-end justify-between border-b border-white/10 pb-8">
            <div>
              <p className="text-sm font-bold text-muted-foreground/80 uppercase tracking-wider mb-2">{t('product.price')}</p>
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
                  {formatPrice(product.price)}
                </span>
              </div>
            </div>
          </div>
          
          <div className="prose prose-invert border-l-2 border-primary/30 pl-6 rtl:pr-6 rtl:pl-0 rtl:border-l-0 rtl:border-r-2 text-muted-foreground">
            <p className="whitespace-pre-wrap leading-relaxed text-lg font-medium">
              {product.description || t('product.no_desc')}
            </p>
          </div>

          <div className="flex flex-col gap-4 sm:flex-row pt-4">
            {!product.is_manual_delivery && stock !== null && stock === 0 ? (
              <a 
                href="https://wa.me/your_number" 
                target="_blank"
                rel="noreferrer"
                className="group flex flex-1 items-center justify-center gap-3 rounded-2xl bg-secondary/50 px-8 py-5 text-lg font-bold text-muted-foreground border border-white/5 transition-all hover:bg-secondary hover:text-foreground backdrop-blur-sm"
              >
                <AlertCircle className="h-6 w-6 text-yellow-500 transition-transform group-hover:scale-110" />
                {t('product.out_of_stock')}
              </a>
            ) : (
              <button 
                onClick={() => {
                  addToCart({
                    product_id: product.id,
                    name: product.name,
                    price: product.price,
                    image_url: product.image_url
                  })
                  setAdded(true)
                  setTimeout(() => setAdded(false), 2000)
                }}
                className={`relative overflow-hidden flex flex-1 items-center justify-center gap-3 rounded-2xl px-8 py-5 text-lg font-bold text-white shadow-xl transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl ${
                  added 
                    ? "bg-emerald-500 shadow-emerald-500/30 ring-2 ring-emerald-400 ring-offset-2 ring-offset-background" 
                    : "bg-primary shadow-primary/30 hover:bg-blue-600 hover:shadow-blue-500/40"
                }`}
              >
                {!added && <div className="absolute inset-0 h-full w-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full hover:animate-[shimmer_1.5s_infinite]" />}
                
                <span className="relative z-10 flex items-center gap-3">
                  {added ? (
                    <>
                      <Check className="h-6 w-6 animate-in zoom-in" /> {t('product.added')}
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="h-6 w-6 transition-transform group-hover:scale-110" /> {t('product.add_to_cart')}
                    </>
                  )}
                </span>
              </button>
            )}
          </div>
          
          <div className="mt-6 flex flex-col gap-4 rounded-2xl bg-secondary/20 p-6 text-sm text-muted-foreground border border-white/5 backdrop-blur-sm shadow-inner">
            <div className="flex items-start gap-4">
              <div className="rounded-full bg-primary/10 p-2 text-primary mt-0.5">
                <Info className="h-5 w-5 shrink-0" />
              </div>
              <p className="leading-relaxed">
                {product.is_manual_delivery 
                  ? t('product.info.manual')
                  : t('product.info.code')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  )
}
