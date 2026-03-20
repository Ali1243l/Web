-- إضافة حقل source_id لجدول المنتجات المحلي لمعرفة مصدره وحالة مزامنته
ALTER TABLE public.products
ADD COLUMN IF NOT EXISTS source_id text UNIQUE,
ADD COLUMN IF NOT EXISTS is_hidden boolean DEFAULT false; -- للتحكم بظهور المنتج للزبائن

-- إصلاح سياسات الأمان الخاصة بالمنتجات (RLS) للسماح للمدراء بإضافة وتعديل المنتجات المستوردة
CREATE POLICY "Admins can insert products" ON public.products
FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
);

CREATE POLICY "Admins can update products" ON public.products
FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
);

CREATE POLICY "Admins can delete products" ON public.products
FOR DELETE USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
);
