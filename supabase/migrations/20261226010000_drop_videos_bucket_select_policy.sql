-- videos 是公開 bucket：前台用 /storage/v1/object/public/… 網址讀檔，不經過 RLS，不需要 SELECT policy
-- 保留 SELECT 反而讓任何人都能用 storage API 的 list() 列出整個 bucket 的檔名（Supabase Security Advisor 警告）
-- 後台只用 upload()（未開 upsert，只需 INSERT）與 getPublicUrl()（純字串組合），拿掉後不影響上傳與播放

DROP POLICY IF EXISTS "Anyone can read videos bucket" ON storage.objects;
