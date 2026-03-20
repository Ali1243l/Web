'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useSettings } from '@/lib/SettingsContext'
import { Save, Loader2, DollarSign, Store, Activity } from 'lucide-react'

export default function AdminSettingsPage() {
  const { storeSettings, refreshStoreSettings } = useSettings()
  const [loading, setLoading] = useState(false)
  
  const [storeName, setStoreName] = useState(storeSettings.store_name)
  const [usdRate, setUsdRate] = useState(storeSettings.usd_to_iqd_rate.toString())
  const [maintenance, setMaintenance] = useState(storeSettings.maintenance_mode)

  // المزامنة في حال تم تغيير الإعدادات من الواجهة الأخرى
  useEffect(() => {
    setStoreName(storeSettings.store_name)
    setUsdRate(storeSettings.usd_to_iqd_rate.toString())
    setMaintenance(storeSettings.maintenance_mode)
  }, [storeSettings])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const { error } = await supabase
        .from('store_settings')
        .update({
          store_name: storeName,
          usd_to_iqd_rate: parseFloat(usdRate),
          maintenance_mode: maintenance
        })
        .eq('id', 1)

      if (error) throw error

      await refreshStoreSettings() // تحديث البيانات في الموقع كله!
      alert('✅ تم حفظ الإعدادات العالمية للمتجر بنجاح!')
    } catch (err: unknown) {
      alert('حدث خطأ أثناء الحفظ: ' + (err instanceof Error ? err.message : String(err)))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="border-b border-white/10 pb-6">
        <h1 className="text-3xl font-bold text-foreground">إعدادات المتجر العامة</h1>
        <p className="mt-2 text-muted-foreground">تحكم بمعلومات الموقع، وسعر الصرف التلقائي، وحالة الصيانة.</p>
      </div>

      <form onSubmit={handleSave} className="space-y-8 bg-secondary/20 p-8 rounded-2xl border border-white/5">
        
        {/* معلومات المتجر */}
        <div>
          <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
            <Store className="h-5 w-5 text-primary" />
            معلومات الموقع
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-2">
                اسم المتجر
              </label>
              <input
                type="text"
                required
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-background px-4 py-3 text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>
        </div>

        <div className="border-t border-white/5" />

        {/* العملات */}
        <div>
          <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-emerald-500" />
            سعر الصرف والعملات
          </h2>
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-2 flex items-center justify-between">
              <span>سعر تصريف الدولار مقابل الدينار العراقي</span>
              <span className="text-emerald-400 font-bold">$1 = {usdRate} د.ع</span>
            </label>
            <div className="relative">
              <input
                type="number"
                required
                min="1"
                step="0.01"
                value={usdRate}
                onChange={(e) => setUsdRate(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-background pl-16 pr-4 py-3 text-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 direction-ltr"
                dir="ltr"
              />
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">IQD</span>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">هذا الرقم سيستخدم لتحويل أسعار الألعاب في المتجر للزبائن الذين اختاروا عرض الأسعار بالدولار.</p>
          </div>
        </div>

        <div className="border-t border-white/5" />

        {/* حالة الموقع */}
        <div>
          <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
            <Activity className="h-5 w-5 text-yellow-500" />
            حالة الموقع
          </h2>
          <label className="flex items-start gap-4 cursor-pointer p-4 rounded-xl border border-white/5 bg-background hover:bg-white/5 transition-colors">
            <div className="flex h-6 items-center">
              <input
                type="checkbox"
                checked={maintenance}
                onChange={(e) => setMaintenance(e.target.checked)}
                className="h-5 w-5 rounded border-white/10 bg-secondary text-primary focus:ring-primary focus:ring-offset-background"
              />
            </div>
            <div>
              <p className="font-medium text-foreground">وضع الصيانة (قريباً)</p>
              <p className="text-sm text-muted-foreground">عند تفعيله لن يتمكن الزوار من تصفح الألعاب. (يجب برمجتها لاحقاً في ملفات الـ Middleware).</p>
            </div>
          </label>
        </div>

        <div className="pt-4 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 rounded-lg bg-primary px-8 py-3 font-bold text-white shadow-lg hover:bg-blue-600 disabled:opacity-50 transition-colors"
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
            حفظ التغييرات
          </button>
        </div>
      </form>
    </div>
  )
}
