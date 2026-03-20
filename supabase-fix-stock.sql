-- إضافة حقل لتحديد نوع التسليم (تلقائي بأكواد أو يدوي لحسابات/شحن)
ALTER TABLE public.products
ADD COLUMN IF NOT EXISTS is_manual_delivery boolean DEFAULT false;

-- إنشاء دالة للتحقق من المخزون وتتخطى سياسات الأمان العادية (SECURITY DEFINER)
-- حتى يتمكن الزائر من معرفة العدد المتوفر دون الحاجة لصلاحية الإدارة
CREATE OR REPLACE FUNCTION public.get_available_stock(p_product_id uuid)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  stock_count integer;
BEGIN
  SELECT count(*)
  INTO stock_count
  FROM public.inventory_codes
  WHERE product_id = p_product_id AND status = 'available';
  
  RETURN stock_count;
END;
$$;
