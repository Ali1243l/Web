/* eslint-disable @next/next/no-img-element */
'use client'

import Link from 'next/link'
import { ShoppingCart, Gamepad2, Star, TrendingUp, ShieldCheck, Zap, ArrowLeft } from 'lucide-react'
import { useSettings } from '@/lib/SettingsContext'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function Home() {
  const { formatPrice, t } = useSettings();
  const [bestSellers, setBestSellers] = useState<{ id: string, name: string, price: number, image_url: string }[]>([])

  useEffect(() => {
    async function fetchBestSellers() {
      // Fetch some products for Best Sellers section
      const { data } = await supabase
        .from('products')
        .select('*')
        .eq('is_hidden', false)
        .order('created_at', { ascending: false })
        .limit(4)
      if (data) setBestSellers(data)
    }
    fetchBestSellers()
  }, [])

  return (
    <div className="flex flex-col items-center flex-1">
      {/* Hero Section */}
      <section className="relative w-full flex-1 flex flex-col items-center justify-center bg-background overflow-hidden min-h-[calc(100vh-6rem)]">
        
        {/* Gaming Background Image with Overlay */}
        <div 
          className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat transition-transform duration-[20s] ease-linear hover:scale-110"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=2070&auto=format&fit=crop')" }}
        />
        {/* Dark Overlay for readability */}
        <div className="absolute inset-0 z-0 bg-background/85 md:bg-background/80 backdrop-blur-[2px]" />

        {/* Subtle Background Glowing Elements */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[100px] mix-blend-screen opacity-50 z-0" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-secondary/30 rounded-full blur-[100px] mix-blend-screen opacity-50 z-0" />
        
        <div className="container relative z-10 mx-auto px-4 py-20 text-center flex flex-col items-center justify-center flex-1 my-auto">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-sm font-bold text-primary mb-8 backdrop-blur-md shadow-[0_0_15px_rgba(59,130,246,0.2)]">
            <Star className="h-4 w-4" />
            <span>متجر الألعاب الرقمية الأول في العراق</span>
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl md:text-7xl text-foreground mb-6 leading-tight max-w-4xl drop-shadow-2xl">
            {t('home.hero.title1')} <br className="hidden sm:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-cyan-400 mt-2 block filter drop-shadow-[0_0_20px_rgba(59,130,246,0.4)]">
              {t('app.name')}
            </span>
          </h1>
          
          <p className="mx-auto max-w-2xl text-lg text-white/80 sm:text-xl mb-10 leading-relaxed font-medium drop-shadow-md">
            {t('home.hero.desc')}
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto">
            <Link 
              href="/products" 
              className="group flex w-full sm:w-auto items-center justify-center gap-3 rounded-2xl bg-primary px-10 py-5 text-lg font-bold text-primary-foreground shadow-[0_0_30px_rgba(59,130,246,0.4)] transition-all duration-300 hover:bg-blue-600 hover:shadow-[0_0_40px_rgba(59,130,246,0.6)] hover:-translate-y-1 relative overflow-hidden"
            >
              <div className="absolute inset-0 h-full w-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]" />
              <span className="relative z-10">{t('home.hero.cta')}</span>
              <ArrowLeft className="h-5 w-5 relative z-10 transition-transform group-hover:-translate-x-2 rtl:rotate-0 ltr:rotate-180" />
            </Link>

            <Link 
              href="/products" 
              className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-2xl bg-secondary/60 backdrop-blur-md border border-white/10 px-10 py-5 text-lg font-bold text-white transition-all duration-300 hover:bg-secondary hover:shadow-[0_0_25px_rgba(255,255,255,0.1)] hover:-translate-y-1"
            >
              عروض اليوم
            </Link>
          </div>

          {/* Trust Elements */}
          <div className="mt-20 grid grid-cols-1 sm:grid-cols-3 gap-6 w-full max-w-4xl mx-auto border-t border-white/10 pt-10">
            <div className="flex flex-col items-center justify-center gap-3 transition-transform hover:scale-105">
              <div className="rounded-full bg-emerald-500/20 p-4 text-emerald-400 border border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.2)]">
                <Zap className="h-7 w-7" />
              </div>
              <span className="text-base font-bold text-white/90 drop-shadow-md">تسليم فوري للكود</span>
            </div>
            <div className="flex flex-col items-center justify-center gap-3 transition-transform hover:scale-105">
              <div className="rounded-full bg-blue-500/20 p-4 text-blue-400 border border-blue-500/30 shadow-[0_0_15px_rgba(59,130,246,0.2)]">
                <ShieldCheck className="h-7 w-7" />
              </div>
              <span className="text-base font-bold text-white/90 drop-shadow-md">طرق دفع آمنة (زين كاش، بطاقات)</span>
            </div>
            <div className="flex flex-col items-center justify-center gap-3 transition-transform hover:scale-105">
              <div className="rounded-full bg-yellow-500/20 p-4 text-yellow-400 border border-yellow-500/30 shadow-[0_0_15px_rgba(234,179,8,0.2)]">
                <Star className="h-7 w-7" />
              </div>
              <span className="text-base font-bold text-white/90 drop-shadow-md">تقييم ممتاز للمتجر</span>
            </div>
          </div>
        </div>
      </section>

      {/* Best Sellers Section */}
      {bestSellers.length > 0 && (
        <section className="w-full py-20 bg-secondary/10 relative z-10 border-t border-white/5">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row items-center justify-between mb-12 gap-4">
              <div>
                <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl text-foreground flex items-center gap-3">
                  <TrendingUp className="h-8 w-8 text-emerald-500" />
                  الأكثر مبيعاً
                </h2>
                <p className="mt-2 text-muted-foreground font-medium">الألعاب والمنتجات الأكثر طلباً في المتجر</p>
              </div>
              <Link href="/products" className="hidden md:flex items-center gap-2 text-primary font-bold hover:text-blue-400 transition-colors">
                عرض كل الألعاب <ArrowLeft className="h-4 w-4 rtl:rotate-0 ltr:rotate-180" />
              </Link>
            </div>
            
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {bestSellers.map(product => (
                <Link 
                  key={product.id} 
                  href={`/products/${product.id}`}
                  className="group relative flex flex-col overflow-hidden rounded-[2rem] bg-secondary/20 border border-white/5 backdrop-blur-sm transition-all duration-500 hover:-translate-y-2 hover:bg-secondary/30 hover:shadow-[0_8px_40px_rgba(59,130,246,0.15)] hover:border-white/10"
                >
                  <div className="absolute inset-0 -z-10 bg-gradient-to-br from-primary/10 via-transparent to-purple-500/10 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-background/50 p-6 flex items-center justify-center">
                    {product.image_url ? (
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="max-h-full max-w-full object-contain drop-shadow-[0_20px_20px_rgba(0,0,0,0.5)] transition-transform duration-700 ease-out group-hover:scale-110 group-hover:-rotate-3"
                      />
                    ) : (
                      <Gamepad2 className="h-16 w-16 text-muted-foreground/30" />
                    )}
                    <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-secondary/30 to-transparent" />
                  </div>
                  
                  <div className="relative flex flex-1 flex-col justify-between p-6">
                    <div>
                      <h3 className="text-xl font-bold mb-2 text-foreground transition-colors group-hover:text-primary line-clamp-1">{product.name}</h3>
                      <div className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400 mb-2">{formatPrice(product.price)}</div>
                    </div>
                    
                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-xs font-semibold text-primary/70 transition-colors group-hover:text-primary">عرض &rarr;</span>
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary transition-all duration-300 group-hover:bg-primary group-hover:text-white group-hover:shadow-[0_0_15px_rgba(59,130,246,0.5)] group-hover:scale-110">
                        <ShoppingCart className="h-4 w-4" />
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
            
            <div className="mt-8 md:hidden flex justify-center">
              <Link href="/products" className="flex items-center justify-center gap-2 rounded-xl bg-secondary/80 px-8 py-3 font-bold text-foreground hover:bg-secondary">
                عرض جميع الألعاب
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Code Activation Guide */}
      <section className="w-full py-24 bg-background relative border-t border-white/5 overflow-hidden">
        {/* Decorative background blur */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-primary/5 rounded-full blur-[120px] mix-blend-screen pointer-events-none" />
        
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl text-foreground mb-4">طريقة تفعيل الأكواد</h2>
            <div className="h-1 w-20 bg-primary mx-auto rounded-full opacity-50 mb-6" />
            <p className="text-lg text-muted-foreground font-medium max-w-2xl mx-auto">خطوات بسيطة وسريعة لتفعيل اللعبة وحفظها في مكتبتك للأبد</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative max-w-5xl mx-auto">
            {/* connecting line */}
            <div className="hidden md:block absolute top-[40%] left-[10%] w-[80%] h-1 bg-gradient-to-r from-transparent via-primary/30 to-transparent z-0" />
            
            <div className="bg-secondary/30 backdrop-blur-md border border-white/10 p-8 rounded-[2rem] relative z-10 text-center shadow-xl transition-transform hover:-translate-y-2 hover:bg-secondary/40 hover:border-primary/30">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary/20 to-blue-500/20 text-primary flex items-center justify-center mx-auto mb-6 border border-primary/20 shadow-[0_0_20px_rgba(59,130,246,0.2)]">
                <span className="text-3xl font-black">1</span>
              </div>
              <h3 className="text-2xl font-bold mb-4 text-foreground">استلم الكود</h3>
              <p className="text-muted-foreground text-sm leading-relaxed font-medium">بعد إتمام الدفع بنجاح، سيظهر كود تفعيل اللعبة مباشرة في صفحة &quot;خيارات حسابي&quot; في قسم الطلبات المكتملة.</p>
            </div>

            <div className="bg-secondary/30 backdrop-blur-md border border-white/10 p-8 rounded-[2rem] relative z-10 text-center shadow-xl transition-transform hover:-translate-y-2 hover:bg-secondary/40 hover:border-emerald-500/30">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 text-emerald-400 flex items-center justify-center mx-auto mb-6 border border-emerald-500/20 shadow-[0_0_20px_rgba(16,185,129,0.2)]">
                <span className="text-3xl font-black">2</span>
              </div>
              <h3 className="text-2xl font-bold mb-4 text-foreground">افتح المنصة</h3>
              <p className="text-muted-foreground text-sm leading-relaxed font-medium">افتح المنصة الخاصة باللعبة (مثل Steam، PlayStation، أو Xbox) وسجل الدخول لحسابك وانتقل إلى قسم الاسترداد (Redeem).</p>
            </div>

            <div className="bg-secondary/30 backdrop-blur-md border border-white/10 p-8 rounded-[2rem] relative z-10 text-center shadow-xl transition-transform hover:-translate-y-2 hover:bg-secondary/40 hover:border-purple-500/30">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 text-purple-400 flex items-center justify-center mx-auto mb-6 border border-purple-500/20 shadow-[0_0_20px_rgba(168,85,247,0.2)]">
                <span className="text-3xl font-black">3</span>
              </div>
              <h3 className="text-2xl font-bold mb-4 text-foreground">استمتع باللعب</h3>
              <p className="text-muted-foreground text-sm leading-relaxed font-medium">قم بإدخال الكود لتصبح اللعبة ضمن مكتبتك الرقمية للأبد! العب واستمتع في أي وقت وبأقصى سرعة تحميل.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="relative w-full py-24 bg-secondary/5 border-t border-white/5">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl text-foreground mb-4">{t('home.features.title')}</h2>
            <div className="h-1 w-16 bg-primary mx-auto rounded-full opacity-50" />
          </div>
          
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                icon: <Zap className="h-7 w-7 text-primary" />,
                title: t('home.features.speed.title'),
                description: t('home.features.speed.desc'),
                color: 'from-primary/10 to-transparent'
              },
              {
                icon: <ShieldCheck className="h-7 w-7 text-emerald-500" />,
                title: t('home.features.secure.title'),
                description: t('home.features.secure.desc'),
                color: 'from-emerald-500/10 to-transparent'
              },
              {
                icon: <Gamepad2 className="h-7 w-7 text-blue-500" />,
                title: t('home.features.library.title'),
                description: t('home.features.library.desc'),
                color: 'from-blue-500/10 to-transparent'
              }
            ].map((feature, idx) => (
              <div key={idx} className="group relative flex flex-col items-center text-center p-8 rounded-3xl bg-background border border-white/5 transition-all duration-300 hover:-translate-y-2 hover:border-white/10 hover:shadow-2xl overflow-hidden">
                <div className={`absolute top-0 left-0 right-0 h-32 bg-gradient-to-b ${feature.color} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
                <div className="relative z-10 mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-secondary/50 shadow-inner border border-white/5 transition-transform group-hover:scale-110">
                  {feature.icon}
                </div>
                <h3 className="relative z-10 mb-3 text-xl font-bold text-foreground">{feature.title}</h3>
                <p className="relative z-10 text-muted-foreground leading-relaxed font-medium">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      
      {/* Footer minimal */}
      <footer className="w-full border-t border-white/10 bg-background py-10 mt-auto">
        <div className="container mx-auto text-center text-muted-foreground">
          <Gamepad2 className="mx-auto h-8 w-8 text-primary/30 mb-4" />
          <p className="font-medium">© {new Date().getFullYear()} {t('app.name')}. {t('home.footer.rights')}</p>
        </div>
      </footer>
    </div>
  )
}
