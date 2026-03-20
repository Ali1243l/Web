'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { translations, TranslationKey } from './translations'

type Preferences = {
  language: 'ar' | 'en'
  currency: 'IQD' | 'USD'
  theme: 'dark' | 'light'
}

type StoreSettings = {
  usd_to_iqd_rate: number
  store_name: string
  maintenance_mode: boolean
}

type SettingsContextType = {
  preferences: Preferences
  storeSettings: StoreSettings
  updatePreferences: (newPrefs: Partial<Preferences>) => Promise<void>
  refreshStoreSettings: () => Promise<void>
  formatPrice: (priceInIqd: number) => string
  t: (key: TranslationKey) => string
  dir: 'rtl' | 'ltr'
}

const defaultPreferences: Preferences = {
  language: 'ar',
  currency: 'IQD',
  theme: 'dark'
}

const defaultStoreSettings: StoreSettings = {
  usd_to_iqd_rate: 1500,
  store_name: 'Ludex Store',
  maintenance_mode: false
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined)

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [preferences, setPreferences] = useState<Preferences>(defaultPreferences)
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(defaultStoreSettings)
  const [userId, setUserId] = useState<string | null>(null)

  const fetchUserPreferences = async (uid: string) => {
    const { data } = await supabase.from('profiles').select('preferences').eq('id', uid).single()
    if (data?.preferences) {
      setPreferences({ ...defaultPreferences, ...(data.preferences as Partial<Preferences>) })
    }
  }

  const refreshStoreSettings = async () => {
    const { data } = await supabase.from('store_settings').select('*').eq('id', 1).single()
    if (data) {
      setStoreSettings({
        usd_to_iqd_rate: data.usd_to_iqd_rate || 1500,
        store_name: data.store_name || 'Ludex Store',
        maintenance_mode: data.maintenance_mode || false
      })
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refreshStoreSettings()

    // التحقق من تسجيل الدخول لجلب التفضيلات الشخصية للمستخدم
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUserId(session.user.id)
        fetchUserPreferences(session.user.id)
      } else {
        // إذا كان زائر، جلب التفضيلات من المتصفح (localStorage) إن وجدت
        const savedPrefs = localStorage.getItem('ludex_preferences')
        if (savedPrefs) {
          try {
            setPreferences(JSON.parse(savedPrefs))
          } catch (e) {
            console.error(e)
          }
        }
      }
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        setUserId(session.user.id)
        fetchUserPreferences(session.user.id)
      } else {
        setUserId(null)
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  // تطبيق الثيم (Dark / Light) والاتجاه (RTL / LTR) على جسم الموقع
  useEffect(() => {
    // Theme
    if (preferences.theme === 'light') {
      document.documentElement.classList.remove('dark')
    } else {
      document.documentElement.classList.add('dark')
    }

    // Direction & Language
    const dir = preferences.language === 'ar' ? 'rtl' : 'ltr'
    document.documentElement.dir = dir
    document.documentElement.lang = preferences.language
  }, [preferences.theme, preferences.language])

  const updatePreferences = async (newPrefs: Partial<Preferences>) => {
    const updated = { ...preferences, ...newPrefs }
    setPreferences(updated)
    
    // حفظ للزائر في المتصفح
    localStorage.setItem('ludex_preferences', JSON.stringify(updated))

    // حفظ في قاعدة البيانات إذا كان مسجلاً بالدخول
    if (userId) {
      await supabase.from('profiles').update({ preferences: updated }).eq('id', userId)
    }
  }

  // دالة ذكية لتحويل العملة وعرضها بالشكل الصحيح بناءً على تفضيل المستخدم وسعر الصرف من الإدارة
  const formatPrice = (priceInIqd: number) => {
    if (preferences.currency === 'USD') {
      const priceInUsd = priceInIqd / storeSettings.usd_to_iqd_rate
      return `$${priceInUsd.toFixed(2)}`
    }
    // التنسيق الافتراضي العراقي
    return `${priceInIqd.toLocaleString()} د.ع`
  }

  // دالة الترجمة الذكية
  const t = (key: TranslationKey) => {
    // Fallback لضمان عدم حدوث خطأ إذا كان المفتاح غير موجود في اللغة المختارة
    return translations[preferences.language]?.[key] || translations['en'][key] || key
  }

  const dir = preferences.language === 'ar' ? 'rtl' : 'ltr'

  return (
    <SettingsContext.Provider value={{
      preferences,
      storeSettings,
      updatePreferences,
      refreshStoreSettings,
      formatPrice,
      t,
      dir
    }}>
      {children}
    </SettingsContext.Provider>
  )
}

export function useSettings() {
  const context = useContext(SettingsContext)
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider')
  }
  return context
}
