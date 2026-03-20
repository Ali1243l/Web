'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { ShieldAlert } from 'lucide-react'

export default function BlockGuard({ children }: { children: React.ReactNode }) {
  const [isBlocked, setIsBlocked] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const checkBlockStatus = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (session?.user) {
        const { data } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', session.user.id)
          .single()
        
        if (data?.role === 'blocked') {
          setIsBlocked(true)
        }
      }
      setLoading(false)
    }

    checkBlockStatus()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        checkBlockStatus()
      } else {
        setIsBlocked(false)
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  if (isBlocked) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4 text-center">
        <ShieldAlert className="mb-6 h-24 w-24 text-destructive animate-pulse" />
        <h1 className="mb-4 text-4xl font-bold text-foreground">الحساب قيد المراجعة</h1>
        <p className="max-w-md text-lg text-muted-foreground">
          عذراً، لا يمكنك الوصول إلى الموقع حالياً لأن حسابك قيد المراجعة من قبل الإدارة. يرجى التواصل مع الدعم الفني للمزيد من المعلومات.
        </p>
        <button 
          onClick={() => supabase.auth.signOut()}
          className="mt-8 rounded-full bg-primary px-8 py-3 font-semibold text-primary-foreground transition-all hover:bg-primary/90"
        >
          تسجيل الخروج
        </button>
      </div>
    )
  }

  return <>{children}</>
}
