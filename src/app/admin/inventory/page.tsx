'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { Plus, Trash2, Key, Loader2 } from 'lucide-react'

type Product = {
  id: string
  name: string
}

type Code = {
  id: string
  product_id: string
  code: string
  status: 'available' | 'sold'
  created_at: string
  product?: Product
}

export default function AdminInventoryPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [codes, setCodes] = useState<Code[]>([])
  const [loading, setLoading] = useState(true)
  
  const [selectedProductId, setSelectedProductId] = useState('')
  const [newCode, setNewCode] = useState('')
  const [formLoading, setFormLoading] = useState(false)

  async function fetchData() {
    const [productsRes, codesRes] = await Promise.all([
      supabase.from('products').select('id, name').order('created_at', { ascending: false }),
      supabase.from('inventory_codes').select('*, product:products(id, name)').order('created_at', { ascending: false })
    ])

    if (productsRes.data) setProducts(productsRes.data)
    if (codesRes.data) setCodes(codesRes.data as Code[])
    setLoading(false)
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchData()
  }, [])

  const handleAddCode = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedProductId || !newCode.trim()) return

    setFormLoading(true)
    const { error } = await supabase.from('inventory_codes').insert([
      { product_id: selectedProductId, code: newCode.trim(), status: 'available' }
    ])

    if (!error) {
      setNewCode('')
      fetchData()
    } else {
      alert('حدث خطأ أثناء الإضافة')
      console.error(error)
    }
    setFormLoading(false)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('هل متأكد من حذف هذا الكود؟')) return
    await supabase.from('inventory_codes').delete().eq('id', id)
    fetchData()
  }

  if (loading && codes.length === 0) {
    return <div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
  }

  const availableCodes = codes.filter(c => c.status === 'available')
  const soldCodes = codes.filter(c => c.status === 'sold')

  return (
    <div className="space-y-8">
      <div className="border-b border-white/10 pb-6">
        <h1 className="text-3xl font-bold text-foreground">المخزون والأكواد الرقمية</h1>
        <p className="mt-2 text-muted-foreground">أضف أكواد المنتجات هنا ليتم تسليمها للعملاء لاحقاً.</p>
      </div>

      <div className="rounded-xl border border-white/10 bg-secondary/30 p-6 shadow-xl">
        <h2 className="mb-4 text-xl font-bold flex items-center gap-2">
          <Key className="h-5 w-5 text-primary" />
          إضافة كود جديد
        </h2>
        <form onSubmit={handleAddCode} className="flex flex-col gap-4 sm:flex-row items-end">
          <div className="w-full space-y-2 sm:w-1/3">
            <label className="text-sm font-medium">اختر اللعبة (المنتج)</label>
            <select
              required
              value={selectedProductId}
              onChange={e => setSelectedProductId(e.target.value)}
              className="w-full rounded-md border-0 bg-secondary px-3 py-2.5 text-foreground ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-primary"
            >
              <option value="" disabled>-- اختر اللعبة --</option>
              {products.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div className="w-full space-y-2 sm:w-1/2">
            <label className="text-sm font-medium">الكود الرقمي</label>
            <input
              required
              type="text"
              value={newCode}
              onChange={e => setNewCode(e.target.value)}
              placeholder="مثال: XXXXX-YYYYY-ZZZZZ"
              className="w-full rounded-md border-0 bg-secondary px-3 py-2.5 text-foreground ring-1 ring-inset ring-white/10 font-mono focus:ring-2 focus:ring-primary"
            />
          </div>
          <button
            type="submit"
            disabled={formLoading || !selectedProductId || !newCode.trim()}
            className="flex h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-primary px-6 font-medium text-white hover:bg-blue-600 disabled:opacity-50 sm:w-auto"
          >
            {formLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            إضافة
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Available Codes */}
        <div className="rounded-xl border border-white/10 bg-secondary/20 overflow-hidden">
          <div className="bg-secondary/40 px-6 py-4 border-b border-white/5 flex justify-between items-center">
            <h3 className="font-bold text-emerald-400">الأكواد المتاحة ({availableCodes.length})</h3>
          </div>
          <div className="max-h-[500px] overflow-y-auto p-4">
            {availableCodes.length === 0 ? (
              <p className="text-center text-sm text-muted-foreground py-8">لا توجد أكواد متاحة.</p>
            ) : (
              <div className="space-y-3">
                {availableCodes.map(code => (
                  <div key={code.id} className="flex items-center justify-between rounded-lg bg-background p-3 border border-white/5">
                    <div>
                      <div className="text-xs text-muted-foreground">{code.product?.name}</div>
                      <div className="font-mono text-sm font-semibold tracking-wider">{code.code}</div>
                    </div>
                    <button onClick={() => handleDelete(code.id)} className="text-destructive hover:bg-destructive/10 p-2 rounded transition-colors">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sold Codes */}
        <div className="rounded-xl border border-white/10 bg-secondary/20 overflow-hidden">
          <div className="bg-secondary/40 px-6 py-4 border-b border-white/5 flex justify-between items-center">
            <h3 className="font-bold text-muted-foreground">الأكواد المباعة ({soldCodes.length})</h3>
          </div>
          <div className="max-h-[500px] overflow-y-auto p-4 opacity-70 cursor-not-allowed">
            {soldCodes.length === 0 ? (
              <p className="text-center text-sm text-muted-foreground py-8">لا توجد أكواد مباعة.</p>
            ) : (
              <div className="space-y-3">
                {soldCodes.map(code => (
                  <div key={code.id} className="flex flex-col rounded-lg bg-background p-3 border border-white/5">
                    <div className="text-xs text-muted-foreground">{code.product?.name}</div>
                    <div className="font-mono text-sm font-semibold tracking-wider line-through">{code.code}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
