'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function AuthCallbackPage() {
  const router = useRouter()

  useEffect(() => {
    // الاستماع لتغيير حالة تسجيل الدخول وتوجيه المستخدم للصفحة الرئيسية
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' || session) {
        router.replace('/')
      }
    })
    
    // التحقق المباشر في حال كان الجلسة محفوظة مسبقاً
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        router.replace('/')
      } else {
        // إذا لم يكن هناك جلسة، ننتظر قليلاً ثم نوجهه لتسجيل الدخول
        setTimeout(() => {
          supabase.auth.getSession().then(({ data: { session } }) => {
            if (!session) router.replace('/login')
          })
        }, 3000)
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [router])

  return (
    <div className="flex min-h-[70vh] items-center justify-center">
      <div className="flex flex-col items-center gap-6">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
        <p className="text-xl font-medium text-foreground animate-pulse">جاري المصادقة وإكمال تسجيل الدخول...</p>
        <p className="text-sm text-muted-foreground">سيتم توجيهك تلقائياً لحظات فضلاً...</p>
      </div>
    </div>
  )
}
