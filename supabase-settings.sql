-- 1. إضافة حقل لتخزين إعدادات وتفضيلات المستخدم الشخصية
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS preferences jsonb DEFAULT '{"language": "ar", "currency": "IQD", "theme": "dark"}'::jsonb;

-- 2. إنشاء جدول إعدادات المتجر العامة (للمدير)
CREATE TABLE IF NOT EXISTS public.store_settings (
  id integer PRIMARY KEY DEFAULT 1, -- نستخدم ID 1 دائماً لأننا نريد صفاً واحداً للإعدادات
  usd_to_iqd_rate numeric(10,2) DEFAULT 1500.00 NOT NULL,
  store_name text DEFAULT 'Ludex Store',
  maintenance_mode boolean DEFAULT false,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- إدخال الصف الافتراضي الأول إذا لم يكن موجوداً
INSERT INTO public.store_settings (id, usd_to_iqd_rate) 
VALUES (1, 1500.00) 
ON CONFLICT (id) DO NOTHING;

-- 3. تفعيل الحماية على جدول الإعدادات
ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;

-- السماح للجميع بقراءة الإعدادات (لا يحق لهم التعديل)
CREATE POLICY "Anyone can view store settings." ON public.store_settings FOR SELECT USING (true);

-- السماح فقط للمدراء بالتحديث
CREATE POLICY "Only admins can update store settings." ON public.store_settings FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
);
CREATE POLICY "Only admins can insert store settings." ON public.store_settings FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
);
