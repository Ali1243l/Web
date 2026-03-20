'use client'

import { useState } from 'react'
import { useSettings } from '@/lib/SettingsContext'
import { Check, Loader2, Globe, DollarSign, Moon, Sun, Save } from 'lucide-react'

export default function UserSettingsPage() {
  const { preferences, updatePreferences, t } = useSettings()
  const [loading, setLoading] = useState(false)
  const [lang, setLang] = useState(preferences.language)
  const [curr, setCurr] = useState(preferences.currency)
  const [theme, setTheme] = useState(preferences.theme)

  const handleSave = async () => {
    setLoading(true)
    await updatePreferences({
      language: lang,
      currency: curr,
      theme: theme
    })
    setLoading(false)
    alert(t('settings.save.success'))
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="mb-10 border-b border-white/10 pb-6">
        <h1 className="text-3xl font-bold text-foreground">{t('settings.title')}</h1>
        <p className="mt-2 text-muted-foreground">{t('settings.desc')}</p>
      </div>

      <div className="space-y-8 bg-secondary/20 p-8 rounded-2xl border border-white/5">
        
        {/* Language */}
        <div>
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Globe className="h-5 w-5 text-primary" />
            {t('settings.language')}
          </h2>
          <div className="flex gap-4">
            <button
              onClick={() => setLang('ar')}
              className={`flex items-center gap-2 rounded-xl border px-6 py-3 transition-colors ${
                lang === 'ar' ? 'bg-primary/20 border-primary text-primary' : 'bg-background border-white/10 hover:bg-white/5'
              }`}
            >
              العربية {lang === 'ar' && <Check className="h-4 w-4" />}
            </button>
            <button
              onClick={() => setLang('en')}
              className={`flex items-center gap-2 rounded-xl border px-6 py-3 transition-colors ${
                lang === 'en' ? 'bg-primary/20 border-primary text-primary' : 'bg-background border-white/10 hover:bg-white/5'
              }`}
            >
              English {lang === 'en' && <Check className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="border-t border-white/5 pt-8" />

        {/* Currency */}
        <div>
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-primary" />
            {t('settings.currency')}
          </h2>
          <div className="flex gap-4">
            <button
              onClick={() => setCurr('IQD')}
              className={`flex items-center gap-2 rounded-xl border px-6 py-3 transition-colors ${
                curr === 'IQD' ? 'bg-primary/20 border-primary text-primary' : 'bg-background border-white/10 hover:bg-white/5'
              }`}
            >
              دينار عراقي (IQD) {curr === 'IQD' && <Check className="h-4 w-4" />}
            </button>
            <button
              onClick={() => setCurr('USD')}
              className={`flex items-center gap-2 rounded-xl border px-6 py-3 transition-colors ${
                curr === 'USD' ? 'bg-primary/20 border-primary text-primary' : 'bg-background border-white/10 hover:bg-white/5'
              }`}
            >
              دولار أمريكي (USD) {curr === 'USD' && <Check className="h-4 w-4" />}
            </button>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">{t('settings.currency.desc')}</p>
        </div>

        <div className="border-t border-white/5 pt-8" />

        {/* Theme */}
        <div>
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            {theme === 'dark' ? <Moon className="h-5 w-5 text-primary" /> : <Sun className="h-5 w-5 text-primary" />}
            {t('settings.theme')}
          </h2>
          <div className="flex gap-4">
            <button
              onClick={() => setTheme('dark')}
              className={`flex items-center gap-2 rounded-xl border px-6 py-3 transition-colors ${
                theme === 'dark' ? 'bg-primary/20 border-primary text-primary' : 'bg-background border-white/10 hover:bg-white/5'
              }`}
            >
              {t('settings.theme.dark')} {theme === 'dark' && <Check className="h-4 w-4" />}
            </button>
            <button
              onClick={() => setTheme('light')}
              className={`flex items-center gap-2 rounded-xl border px-6 py-3 transition-colors ${
                theme === 'light' ? 'bg-primary/20 border-primary text-primary' : 'bg-background border-white/10 hover:bg-white/5'
              }`}
            >
              {t('settings.theme.light')} {theme === 'light' && <Check className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="border-t border-white/5 pt-8 flex justify-end">
          <button
            onClick={handleSave}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg bg-emerald-500 px-8 py-3 font-bold text-white shadow-lg hover:bg-emerald-600 disabled:opacity-50 transition-colors"
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
            {t('settings.save')}
          </button>
        </div>

      </div>
    </div>
  )
}
