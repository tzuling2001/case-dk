-- DK TIME 影片資料，結構與 covers 完全相同
CREATE TABLE dk_time (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  date TEXT NOT NULL,
  title TEXT NOT NULL,
  original TEXT DEFAULT '',
  video_id TEXT,
  thumb TEXT,
  url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX dk_time_date_idx ON dk_time (date DESC);

ALTER TABLE dk_time ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view dk_time" ON dk_time
  FOR SELECT USING (true);

CREATE POLICY "Authenticated can insert dk_time" ON dk_time
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated can update dk_time" ON dk_time
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated can delete dk_time" ON dk_time
  FOR DELETE TO authenticated USING (true);

-- URL／欄位長度驗證，比照 20261227020000_harden_input_validation.sql 的 covers 規則
ALTER TABLE dk_time ADD CONSTRAINT dk_time_url_safe
  CHECK (url IS NULL OR url = '' OR url ~* '^https?://' OR url ~ '^/[^/]');
ALTER TABLE dk_time ADD CONSTRAINT dk_time_thumb_safe
  CHECK (thumb IS NULL OR thumb = '' OR thumb ~* '^https?://' OR thumb ~ '^/[^/]');
ALTER TABLE dk_time ADD CONSTRAINT dk_time_date_format
  CHECK (date ~ '^\d{4}(-\d{2}-\d{2})?$');
ALTER TABLE dk_time ADD CONSTRAINT dk_time_title_len CHECK (char_length(title) <= 200);
ALTER TABLE dk_time ADD CONSTRAINT dk_time_original_len CHECK (char_length(original) <= 200);

-- 操作稽核，比照 20261227050000_add_cms_audit.sql
ALTER TABLE dk_time ADD COLUMN updated_by UUID REFERENCES auth.users(id);
CREATE TRIGGER dk_time_set_updated BEFORE INSERT OR UPDATE ON dk_time
  FOR EACH ROW EXECUTE FUNCTION set_updated_by_and_at();

CREATE TRIGGER dk_time_audit AFTER INSERT OR UPDATE OR DELETE ON dk_time
  FOR EACH ROW EXECUTE FUNCTION log_cms_audit();

-- Storage bucket，比照 20261221030000_create_covers_storage_bucket.sql／20261227010000 的收緊寫入政策
INSERT INTO storage.buckets (id, name, public)
VALUES ('dk-time', 'dk-time', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Anyone can read dk-time bucket" ON storage.objects
  FOR SELECT USING (bucket_id = 'dk-time');

CREATE POLICY "Authenticated can insert dk-time bucket" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'dk-time');
CREATE POLICY "Authenticated can update dk-time bucket" ON storage.objects
  FOR UPDATE TO authenticated USING (bucket_id = 'dk-time');
CREATE POLICY "Authenticated can delete dk-time bucket" ON storage.objects
  FOR DELETE TO authenticated USING (bucket_id = 'dk-time');
