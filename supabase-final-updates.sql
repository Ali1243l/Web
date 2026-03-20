-- 1. تحديث قائمة الرتب (إذا لم يتم تشغيل الكود السابق)
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
        CREATE TYPE user_role AS ENUM ('user', 'admin', 'blocked');
    ELSE
        BEGIN
            ALTER TYPE user_role ADD VALUE 'blocked';
        EXCEPTION
            WHEN duplicate_object THEN null;
        END;
    END IF;
END $$;

-- 2. تحديث جدول الحسابات (Profiles)
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS email text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_blocked boolean DEFAULT false; -- للحفاظ على التوافق القديم إذا لزم الأمر

-- 3. تحديث جدول الطلبات (Orders) لدعم الدفع الإلكتروني
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS payment_method text DEFAULT 'manual';
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS stripe_session_id text;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS amount numeric DEFAULT 0;

-- 3.5 تحديث جدول الأكواد (Inventory Codes) لربطها بالطلبات
ALTER TABLE public.inventory_codes ADD COLUMN IF NOT EXISTS order_id uuid REFERENCES public.orders(id);
ALTER TABLE public.inventory_codes ADD COLUMN IF NOT EXISTS is_used boolean DEFAULT false;

-- 4. دالة لمزامنة الإيميلات للمستخدمين الحاليين (اختياري ولكن مفيد)
-- ملاحظة: هذه الدالة تتطلب صلاحيات عالية، يفضل تشغيلها يدوياً إذا لزم الأمر
-- UPDATE public.profiles p SET email = u.email FROM auth.users u WHERE p.id = u.id AND p.email IS NULL;

-- 5. تحديث دالة معالجة المستخدمين الجدد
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

-- 6. حماية الأكواد الرقمية (Inventory Codes)
-- تأكد من تفعيل RLS على الجدول أولاً
ALTER TABLE public.inventory_codes ENABLE ROW LEVEL SECURITY;

-- سياسة للأدمن: وصول كامل
CREATE POLICY "Admins have full access to inventory_codes" ON public.inventory_codes
    FOR ALL USING (
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
    );

-- سياسة للمستخدم: رؤية الأكواد التي اشتراها فقط
CREATE POLICY "Users can view their purchased codes" ON public.inventory_codes
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.orders 
            WHERE orders.id = inventory_codes.order_id 
            AND orders.user_id = auth.uid()
            AND orders.status = 'completed'
        )
    );

-- 7. حماية المنتجات (Products)
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- الجميع يمكنهم رؤية المنتجات
CREATE POLICY "Anyone can view products" ON public.products
    FOR SELECT USING (true);

-- الأدمن فقط يمكنه التعديل
CREATE POLICY "Admins can manage products" ON public.products
    FOR ALL USING (
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
    );

-- 8. حماية الطلبات (Orders)
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- المستخدم يرى طلباته فقط
CREATE POLICY "Users can view their own orders" ON public.orders
    FOR SELECT USING (auth.uid() = user_id);

-- المستخدم يمكنه إنشاء طلب
CREATE POLICY "Users can create orders" ON public.orders
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- الأدمن يرى كل شيء
CREATE POLICY "Admins can view all orders" ON public.orders
    FOR ALL USING (
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
    );
