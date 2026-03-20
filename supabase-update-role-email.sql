-- 1. إضافة حالة الحظر لقائمة الرتب
ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'blocked';

-- 2. إضافة حقل الإيميل لجدول الحسابات
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS email text;

-- 3. تحديث دالة إنشاء الحساب لحفظ الإيميل
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, role)
  VALUES (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.email,
    'user'
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
