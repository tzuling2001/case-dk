-- Photos 頁的照片牆（photos）與手幅（slogans），由後台 /cms/photos 管理
-- 入口頁的堆疊照片只有一組，存在 site_settings 的 photos_stack，不另開資料表
-- 照片由管理者上傳，url 是 Weverse／Instagram 等原始貼文的外部連結

CREATE TABLE photos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  image TEXT NOT NULL,
  alt TEXT NOT NULL DEFAULT '',
  url TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_by UUID REFERENCES auth.users(id),
  CONSTRAINT photos_image_safe CHECK (image ~* '^https?://' OR image ~ '^/[^/]'),
  CONSTRAINT photos_url_safe CHECK (url IS NULL OR url = '' OR url ~* '^https?://'),
  CONSTRAINT photos_alt_len CHECK (char_length(alt) <= 200)
);

-- 一組手幅：正面、背面共用一個連結；前台編號（＃001）由排序產生，不存進資料
CREATE TABLE slogans (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  front TEXT NOT NULL,
  back TEXT NOT NULL,
  alt TEXT NOT NULL DEFAULT '',
  url TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_by UUID REFERENCES auth.users(id),
  CONSTRAINT slogans_front_safe CHECK (front ~* '^https?://' OR front ~ '^/[^/]'),
  CONSTRAINT slogans_back_safe CHECK (back ~* '^https?://' OR back ~ '^/[^/]'),
  CONSTRAINT slogans_url_safe CHECK (url IS NULL OR url = '' OR url ~* '^https?://'),
  CONSTRAINT slogans_alt_len CHECK (char_length(alt) <= 200)
);

CREATE INDEX photos_sort_idx ON photos (sort_order, created_at);
CREATE INDEX slogans_sort_idx ON slogans (sort_order, created_at);

-- 權限：公開讀取，登入後才能寫入
ALTER TABLE photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE slogans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view photos" ON photos FOR SELECT USING (true);
CREATE POLICY "Authenticated can insert photos" ON photos FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated can update photos" ON photos FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated can delete photos" ON photos FOR DELETE TO authenticated USING (true);

CREATE POLICY "Anyone can view slogans" ON slogans FOR SELECT USING (true);
CREATE POLICY "Authenticated can insert slogans" ON slogans FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated can update slogans" ON slogans FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated can delete slogans" ON slogans FOR DELETE TO authenticated USING (true);

-- 操作稽核，比照 20261227050000_add_cms_audit.sql
CREATE TRIGGER photos_set_updated BEFORE INSERT OR UPDATE ON photos
  FOR EACH ROW EXECUTE FUNCTION set_updated_by_and_at();
CREATE TRIGGER photos_audit AFTER INSERT OR UPDATE OR DELETE ON photos
  FOR EACH ROW EXECUTE FUNCTION log_cms_audit();
CREATE TRIGGER slogans_set_updated BEFORE INSERT OR UPDATE ON slogans
  FOR EACH ROW EXECUTE FUNCTION set_updated_by_and_at();
CREATE TRIGGER slogans_audit AFTER INSERT OR UPDATE OR DELETE ON slogans
  FOR EACH ROW EXECUTE FUNCTION log_cms_audit();

-- 三個用途共用的公開 bucket；公開網址讀檔不經過 RLS，不建立 SELECT policy，避免檔名被列出
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('photos', 'photos', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Authenticated can insert photos bucket" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'photos');
CREATE POLICY "Authenticated can update photos bucket" ON storage.objects
  FOR UPDATE TO authenticated USING (bucket_id = 'photos');
CREATE POLICY "Authenticated can delete photos bucket" ON storage.objects
  FOR DELETE TO authenticated USING (bucket_id = 'photos');
