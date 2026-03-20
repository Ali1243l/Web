/* eslint-disable @next/next/no-img-element */
'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import { ShoppingCart, Filter, Loader2 } from 'lucide-react'
import { useSettings } from '@/lib/SettingsContext'

type Product = {
  id: string
  name: string
  description: string
  price: number
  image_url: string
  is_manual_delivery: boolean
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { formatPrice, t } = useSettings()

  useEffect(() => {
    async function fetchProducts() {
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .eq('is_hidden', false) // إخفاء المسودات
          .order('created_at', { ascending: false })

        if (error) {
          setError(t('common.error'))
          console.error(error)
        } else {
          setProducts(data || [])
        }
      } catch (err) {
        setError(t('common.error'))
        console.error(err)
      } finally {
        setLoading(false)
      }
      setLoading(false)
    }

    fetchProducts()
  }, [t])

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center px-4">
        <div className="flex items-center gap-2 rounded-lg bg-destructive/10 p-4 text-destructive border border-destructive/20 max-w-md text-center text-lg">
          <Filter className="h-6 w-6 shrink-0" /> {/* Changed from AlertCircle */}
          <span>{error}</span>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">{t('products.title')}</h1>
        <p className="mt-4 text-lg text-muted-foreground">{t('products.subtitle')}</p>
      </div>

      {products.length === 0 ? (
        <div className="text-center mt-20 text-muted-foreground">
          <p className="text-xl">{t('products.empty')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <Link 
              key={product.id} 
              href={`/products/${product.id}`}
              className="group relative flex flex-col overflow-hidden rounded-[2rem] bg-secondary/20 border border-white/5 backdrop-blur-sm transition-all duration-500 hover:-translate-y-2 hover:bg-secondary/30 hover:shadow-[0_8px_40px_rgba(59,130,246,0.15)] hover:border-white/10"
            >
              {/* Optional glowing background on hover */}
              <div className="absolute inset-0 -z-10 bg-gradient-to-br from-primary/10 via-transparent to-purple-500/10 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

              <div className="relative aspect-[3/4] w-full overflow-hidden bg-background/50 p-8 flex items-center justify-center">
                {/* Product Type Badge */}
                <div className="absolute top-4 right-4 z-10 flex items-center gap-1.5 rounded-full bg-background/80 backdrop-blur-md px-3 py-1.5 text-xs font-bold border border-white/10 shadow-lg">
                  {product.is_manual_delivery ? (
                    <>
                      <span className="flex h-2 w-2 rounded-full bg-yellow-400 shadow-[0_0_8px_rgba(250,204,21,0.8)]" />
                      <span className="text-yellow-400">شحن يدوي</span>
                    </>
                  ) : (
                    <>
                      <span className="flex h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
                      <span className="text-emerald-400">كود فوري</span>
                    </>
                  )}
                </div>

                {product.image_url ? (
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="max-h-full max-w-full object-contain drop-shadow-[0_20px_20px_rgba(0,0,0,0.5)] transition-transform duration-700 ease-out group-hover:scale-110 group-hover:-rotate-3"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-muted-foreground">
                    {t('products.no_image')}
                  </div>
                )}
                
                {/* Bottom gradient overlay to transition smoothly into the content */}
                <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-secondary/20 to-transparent" />
              </div>
              
              <div className="relative flex flex-1 flex-col justify-between p-6">
                <div>
                  <h3 className="text-xl font-bold mb-3 text-foreground transition-colors group-hover:text-primary line-clamp-1">{product.name}</h3>
                  <div className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400 mb-3">{formatPrice(product.price)}</div>
                  <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">{product.description}</p>
                </div>
                
                <div className="mt-6 flex items-center justify-between">
                  <span className="text-xs font-semibold text-primary/70 transition-colors group-hover:text-primary">عرض التفاصيل &rarr;</span>
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary transition-all duration-300 group-hover:bg-primary group-hover:text-white group-hover:shadow-[0_0_20px_rgba(59,130,246,0.5)] group-hover:scale-110">
                    <ShoppingCart className="h-5 w-5" />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
