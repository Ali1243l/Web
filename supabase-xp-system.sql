-- 1. إضافة الحقول الجديدة لجدول (profiles)
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS total_spent numeric(10,2) DEFAULT 0.00 NOT NULL,
ADD COLUMN IF NOT EXISTS level text DEFAULT 'New User' NOT NULL,
ADD COLUMN IF NOT EXISTS avatar_url text;

-- 2. تحديث دالة (Trigger) المستخدمين الجدد لتشمل بيانات Google وصورة العرض
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
DECLARE
  name_val text;
  avatar_val text;
BEGIN
  -- جلب الاسم (من بيانات التسجيل العادية أو جوجل)
  name_val := new.raw_user_meta_data->>'full_name';
  IF name_val IS NULL THEN
    name_val := new.raw_user_meta_data->>'name';
  END IF;

  -- جلب الصورة (من بيانات جوجل)
  avatar_val := new.raw_user_meta_data->>'avatar_url';
  IF avatar_val IS NULL THEN
    avatar_val := new.raw_user_meta_data->>'picture';
  END IF;

  INSERT INTO public.profiles (id, full_name, avatar_url, role)
  VALUES (new.id, name_val, avatar_val, 'user');
  
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. دالة لحساب وتحديث رتبة (مستوى) المستخدم بناءً على المبالغ المصروفة
CREATE OR REPLACE FUNCTION public.calculate_user_level()
RETURNS trigger AS $$
BEGIN
  -- تحديد المستوى بناءً على المجموع
  IF NEW.total_spent >= 1000000 THEN
    NEW.level := 'Diamond';
  ELSIF NEW.total_spent >= 500000 THEN
    NEW.level := 'Platinum';
  ELSIF NEW.total_spent >= 250000 THEN
    NEW.level := 'Gold';
  ELSIF NEW.total_spent >= 100000 THEN
    NEW.level := 'Silver';
  ELSIF NEW.total_spent >= 50000 THEN
    NEW.level := 'Bronze';
  ELSE
    NEW.level := 'Newbie';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- تفعيل الدالة لتعمل تلقائياً عند أي تعديل على حقل المبالغ (total_spent)
DROP TRIGGER IF EXISTS update_user_level_trigger ON public.profiles;
CREATE TRIGGER update_user_level_trigger
  BEFORE UPDATE OF total_spent ON public.profiles
  FOR EACH ROW
  EXECUTE PROCEDURE public.calculate_user_level();

-- 4. دالة آمنة للإدارة: للموافقة على الطلب وإضافة قيمته لحساب العميل
CREATE OR REPLACE FUNCTION public.approve_order_and_add_xp(p_order_id uuid, p_product_price numeric)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_user_id uuid;
BEGIN
  -- جلب رقم العميل صاحب الطلب
  SELECT user_id INTO v_user_id FROM public.orders WHERE id = p_order_id;
  
  IF v_user_id IS NOT NULL THEN
    -- إضافة سعر اللعبة لحساب العميل (سيتم تشغيل التريجر السابق برمجياً لتحديث رتبته)
    UPDATE public.profiles 
    SET total_spent = total_spent + p_product_price 
    WHERE id = v_user_id;
  END IF;
END;
$$;

-- السماح بتنفيذ الدالة
GRANT EXECUTE ON FUNCTION public.approve_order_and_add_xp(uuid, numeric) TO authenticated;
