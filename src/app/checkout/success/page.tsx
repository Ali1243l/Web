'use client'

import { useEffect, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { CheckCircle2, Loader2, Home } from 'lucide-react'
import Link from 'next/link'
import { useCart } from '@/context/CartContext'

function SuccessContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const sessionId = searchParams.get('session_id')
  const { clearCart } = useCart()

  useEffect(() => {
    const verifySession = async () => {
      if (!sessionId) {
        router.push('/')
        return
      }

      try {
        const response = await fetch('/api/checkout/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId }),
        })

        if (response.ok) {
          clearCart()
        } else {
          console.error('Failed to verify payment')
        }
      } catch (err) {
        console.error('Error verifying payment:', err)
      }
    }

    verifySession()
  }, [sessionId, router, clearCart])

  if (!sessionId) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="text-lg text-muted-foreground">جاري التحقق من عملية الدفع...</p>
      </div>
    )
  }

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6 rounded-[2rem] bg-secondary/20 p-10 text-center shadow-2xl border border-white/5 backdrop-blur-sm">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-500 shadow-[0_0_30px_rgba(16,185,129,0.2)]">
          <CheckCircle2 className="h-12 w-12" />
        </div>
        <h1 className="text-3xl font-black text-foreground">تم الدفع بنجاح!</h1>
        <p className="text-lg text-muted-foreground">
          شكراً لتسوقك معنا. تمت عملية الدفع الإلكتروني بنجاح وسيتم تسليم طلبك قريباً.
        </p>
        <div className="pt-6">
          <Link 
            href="/" 
            className="group relative flex w-full items-center justify-center gap-3 rounded-full bg-primary px-8 py-4 text-lg font-bold text-white shadow-[0_0_20px_rgba(59,130,246,0.3)] transition-all hover:bg-blue-600 hover:shadow-[0_0_30px_rgba(59,130,246,0.5)] hover:-translate-y-1 overflow-hidden"
          >
            <span className="relative z-10 flex items-center gap-2">
              <Home className="h-5 w-5" /> العودة للرئيسية
            </span>
            <div className="absolute inset-0 h-full w-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]" />
          </Link>
        </div>
      </div>
    </div>
  )
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    }>
      <SuccessContent />
    </Suspense>
  )
}
