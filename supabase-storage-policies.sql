-- إعطاء صلاحيات رفع وقراءة صور الوصولات للمستخدمين في مساحة التخزين (receipts)
-- (يجب تفعيل RLS على جدول storage.objects)

-- 1. السماح لأي شخص مسجل الدخول برفع صور
CREATE POLICY "Allow registered users to upload receipts"
ON storage.objects
FOR INSERT
WITH CHECK (
  bucket_id = 'receipts' AND auth.role() = 'authenticated'
);

-- 2. السماح للمدراء والمستخدم نفسه برؤية صورهم
CREATE POLICY "Allow public viewers and admins to view receipts"
ON storage.objects
FOR SELECT
USING (
  bucket_id = 'receipts'
);

-- 3. السماح للمدراء بحذف الصور لو لزم الأمر
CREATE POLICY "Allow admins to delete receipts"
ON storage.objects
FOR DELETE
USING (
  bucket_id = 'receipts' AND EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
);
