-- 1. إضافة حقل جهة الاتصال (يوزر تليجرام أو رقم هاتف)
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS contact_info text;

-- 2. إزالة الربط القديم مع auth.users
ALTER TABLE public.orders DROP CONSTRAINT IF EXISTS orders_user_id_fkey;

-- 3. إضافة الربط الجديد مع public.profiles (لإصلاح مشكلة عدم ظهور الطلبات في لوحة الإدارة)
ALTER TABLE public.orders ADD CONSTRAINT orders_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;
