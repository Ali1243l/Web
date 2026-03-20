/* eslint-disable @next/next/no-img-element */
'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { supabaseSource } from '@/lib/supabase-source'
import { Plus, Trash2, Edit, Loader2, Save, X, Image as ImageIcon, Eye, EyeOff, Globe } from 'lucide-react'

type Product = {
  id: string
  name: string
  description: string
  price: number
  image_url: string
  source_id?: string
  is_hidden?: boolean
  is_manual_delivery?: boolean
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [formLoading, setFormLoading] = useState(false)
  
  // Create / Edit state
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [isHidden, setIsHidden] = useState(false)
  const [isManualDelivery, setIsManualDelivery] = useState(false)
  const [saveToSource, setSaveToSource] = useState(false)
  const [currentSourceId, setCurrentSourceId] = useState<string | null>(null)

  useEffect(() => {
    fetchProducts()
  }, [])

  async function fetchProducts() {
    setLoading(true)
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false })
      
    if (!error && data) {
      setProducts(data)
    }
    setLoading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormLoading(true)

    const productData = {
      name,
      description,
      price: parseFloat(price),
      image_url: imageUrl,
      is_hidden: isHidden,
      is_manual_delivery: isManualDelivery
    }

    try {
      if (editId) {
        // Update Local
        const { error } = await supabase.from('products').update(productData).eq('id', editId)
        if (error) throw error

        // Update Source if checked and it's an imported product
        if (saveToSource && currentSourceId) {
          const { error: sourceError } = await supabaseSource
            .from('products')
            .update({
              name: productData.name,
              description: productData.description,
              price: productData.price,
              image_url: productData.image_url
            })
            .eq('id', currentSourceId)
          
          if (sourceError) {
            alert('تم الحفظ محلياً لكن فشل التحديث في القاعدة المركزية: ' + sourceError.message)
          } else {
            alert('تم حفظ التعديلات في المتجر المحلي والقاعدة المركزية بنجاح!')
          }
        }
      } else {
        // Insert Local
        const { error } = await supabase.from('products').insert([productData])
        if (error) throw error
      }
    } catch (err: unknown) {
      alert('خطأ أثناء الحفظ: ' + (err instanceof Error ? err.message : String(err)))
    }

    setFormLoading(false)
    resetForm()
    fetchProducts()
  }

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا المنتج؟ سيتم حذف جميع الأكواد المرتبطة به أيضاً.')) return
    await supabase.from('products').delete().eq('id', id)
    fetchProducts()
  }

  const handleEdit = (product: Product) => {
    setEditId(product.id)
    setName(product.name)
    setDescription(product.description || '')
    setPrice(product.price.toString())
    setImageUrl(product.image_url || '')
    setIsHidden(product.is_hidden || false)
    setIsManualDelivery(product.is_manual_delivery || false)
    setCurrentSourceId(product.source_id || null)
    setSaveToSource(false)
    setShowForm(true)
  }

  const resetForm = () => {
    setShowForm(false)
    setEditId(null)
    setName('')
    setDescription('')
    setPrice('')
    setImageUrl('')
    setIsHidden(false)
    setIsManualDelivery(false)
    setCurrentSourceId(null)
    setSaveToSource(false)
  }

  if (loading && products.length === 0) {
    return <div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-white/10 pb-6">
        <h1 className="text-3xl font-bold text-foreground">إدارة المنتجات</h1>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 font-medium text-white hover:bg-blue-600 transition-colors"
          >
            <Plus className="h-4 w-4" />
            منتج جديد
          </button>
        )}
      </div>

      {showForm && (
        <div className="rounded-xl border border-white/10 bg-secondary/30 p-6 shadow-xl">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-bold">{editId ? 'تعديل المنتج' : 'إضافة منتج جديد'}</h2>
            <button onClick={resetForm} className="text-muted-foreground hover:text-foreground">
              <X className="h-5 w-5" />
            </button>
          </div>
          
          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium">اسم المنتج (اللعبة)</label>
              <input required type="text" value={name} onChange={e => setName(e.target.value)} className="w-full rounded-md border-0 bg-secondary px-3 py-2 text-foreground ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-primary" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">السعر (د.ع)</label>
              <input required type="number" step="0.01" value={price} onChange={e => setPrice(e.target.value)} className="w-full rounded-md border-0 bg-secondary px-3 py-2 text-foreground ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-primary" />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-medium">رابط الصورة (URL)</label>
              <div className="flex gap-2">
                <input type="url" value={imageUrl} onChange={e => setImageUrl(e.target.value)} className="w-full rounded-md border-0 bg-secondary px-3 py-2 text-foreground ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-primary" placeholder="https://example.com/image.jpg" />
                <div className="flex items-center justify-center rounded-md bg-secondary px-3 ring-1 ring-inset ring-white/10">
                  <ImageIcon className="h-5 w-5 text-muted-foreground" />
                </div>
              </div>
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-medium">الوصف</label>
              <textarea rows={3} value={description} onChange={e => setDescription(e.target.value)} className="w-full rounded-md border-0 bg-secondary px-3 py-2 text-foreground ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-primary" />
            </div>

            <div className="md:col-span-2 flex flex-col sm:flex-row gap-4 justify-between bg-secondary/50 p-4 rounded-xl border border-white/5 mt-2">
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" checked={isHidden} onChange={e => setIsHidden(e.target.checked)} className="h-5 w-5 rounded border-white/10 bg-background text-primary focus:ring-primary" />
                <div>
                  <div className="font-semibold flex items-center gap-2">
                    {isHidden ? <EyeOff className="h-4 w-4 text-orange-400" /> : <Eye className="h-4 w-4 text-emerald-400" />}
                    إخفاء المنتج عن الزبائن (مسودة)
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">عند التفعيل، لن يظهر المنتج في الواجهة الرئيسية للمتجر</div>
                </div>
              </label>

              <label className="flex items-center gap-3 cursor-pointer border-t sm:border-t-0 sm:border-r border-white/10 pt-4 sm:pt-0 sm:pr-4">
                <input type="checkbox" checked={isManualDelivery} onChange={e => setIsManualDelivery(e.target.checked)} className="h-5 w-5 rounded border-white/10 bg-background text-purple-500 focus:ring-purple-500" />
                <div>
                  <div className="font-semibold flex items-center gap-2 text-purple-400">
                    بدون أكواد (تسليم يدوي لحساب أو شحن)
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">عند تفعيله لن يسأل عن كمية الأكواد وسيكون متاحاً دائماً</div>
                </div>
              </label>

              {currentSourceId && (
                <label className="flex items-center gap-3 cursor-pointer border-t sm:border-t-0 sm:border-r border-white/10 pt-4 sm:pt-0 sm:pr-4">
                  <input type="checkbox" checked={saveToSource} onChange={e => setSaveToSource(e.target.checked)} className="h-5 w-5 rounded border-white/10 bg-background text-blue-500 focus:ring-blue-500" />
                  <div>
                    <div className="font-semibold flex items-center gap-2 text-blue-400">
                      <Globe className="h-4 w-4" />
                      حفظ في القاعدة المركزية أيضاً
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">سيتم تطبيق هذا التعديل على مصدر اللعبة الأساسي (خطر)</div>
                  </div>
                </label>
              )}
            </div>
            
            <div className="md:col-span-2 flex justify-end gap-3 pt-4 border-t border-white/5">
              <button type="button" onClick={resetForm} className="rounded-lg px-4 py-2 font-medium text-muted-foreground hover:bg-white/5">إلغاء</button>
              <button type="submit" disabled={formLoading} className="flex items-center gap-2 rounded-lg bg-primary px-6 py-2 font-medium text-white hover:bg-blue-600 disabled:opacity-50">
                {formLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                حفظ
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="rounded-xl border border-white/10 bg-secondary/20 overflow-hidden">
        <table className="w-full text-right text-sm text-muted-foreground">
          <thead className="bg-secondary/50 text-xs font-semibold uppercase text-foreground">
            <tr>
              <th className="px-6 py-4">المنتج</th>
              <th className="px-6 py-4">السعر</th>
              <th className="px-6 py-4 text-center">الإجراءات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {products.map((product) => (
              <tr key={product.id} className="transition-colors hover:bg-white/5">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 shrink-0 overflow-hidden rounded bg-secondary">
                      {product.image_url ? (
                        <img src={product.image_url} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <ImageIcon className="m-auto h-full w-4 text-muted-foreground/30" />
                      )}
                    </div>
                    <div>
                      <div className="font-medium text-foreground flex items-center gap-2">
                        {product.name}
                        {product.source_id && <span className="rounded bg-blue-500/20 px-2 py-0.5 text-[10px] font-bold text-blue-400">مستورد</span>}
                        {product.is_hidden && <span className="rounded bg-orange-500/20 px-2 py-0.5 text-[10px] font-bold text-orange-400">مخفي</span>}
                        {product.is_manual_delivery && <span className="rounded bg-purple-500/20 px-2 py-0.5 text-[10px] font-bold text-purple-400">بدون أكواد</span>}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 font-medium text-emerald-400">
                  {product.price} د.ع
                </td>
                <td className="px-6 py-4 text-center">
                  <div className="flex justify-center gap-2">
                    <button onClick={() => handleEdit(product)} className="rounded p-2 text-primary hover:bg-primary/10 transition-colors">
                      <Edit className="h-4 w-4" />
                    </button>
                    <button onClick={() => handleDelete(product.id)} className="rounded p-2 text-destructive hover:bg-destructive/10 transition-colors">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr>
                <td colSpan={3} className="px-6 py-8 text-center text-muted-foreground">
                  لا توجد منتجات مضافة بعد.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
