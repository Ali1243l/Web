-- 1. دالة آمنة لمعرفة عدد الأكواد المتاحة للعبة معينة دون كشف الأكواد نفسها (تُشغل بصلاحيات الإدارة)
CREATE OR REPLACE FUNCTION public.get_available_stock(p_product_id uuid)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  stock integer;
BEGIN
  SELECT count(*) INTO stock 
  FROM public.inventory_codes 
  WHERE product_id = p_product_id AND status = 'available';
  
  RETURN stock;
END;
$$;

-- السماح للجميع بتنفيذ الدالة
GRANT EXECUTE ON FUNCTION public.get_available_stock(uuid) TO public;
GRANT EXECUTE ON FUNCTION public.get_available_stock(uuid) TO anon;
GRANT EXECUTE ON FUNCTION public.get_available_stock(uuid) TO authenticated;

-- 2. سياسة جديدة تسمح للمستخدم بقراءة الكود الخاص به فقط (الذي تم تسليمه له في الطلب)
CREATE POLICY "Users can view own assigned codes." ON public.inventory_codes 
FOR SELECT USING (
  id IN (SELECT assigned_code_id FROM public.orders WHERE user_id = auth.uid())
);
