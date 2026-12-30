-- INSIDE SEVENTEEN 影片資料，結構與 dk_time 完全相同
CREATE TABLE inside_seventeen (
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

CREATE INDEX inside_seventeen_date_idx ON inside_seventeen (date DESC);

ALTER TABLE inside_seventeen ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view inside_seventeen" ON inside_seventeen
  FOR SELECT USING (true);

CREATE POLICY "Authenticated can insert inside_seventeen" ON inside_seventeen
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated can update inside_seventeen" ON inside_seventeen
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated can delete inside_seventeen" ON inside_seventeen
  FOR DELETE TO authenticated USING (true);

-- URL／欄位長度驗證，比照 dk_time
ALTER TABLE inside_seventeen ADD CONSTRAINT inside_seventeen_url_safe
  CHECK (url IS NULL OR url = '' OR url ~* '^https?://' OR url ~ '^/[^/]');
ALTER TABLE inside_seventeen ADD CONSTRAINT inside_seventeen_thumb_safe
  CHECK (thumb IS NULL OR thumb = '' OR thumb ~* '^https?://' OR thumb ~ '^/[^/]');
ALTER TABLE inside_seventeen ADD CONSTRAINT inside_seventeen_date_format
  CHECK (date ~ '^\d{4}(-\d{2}-\d{2})?$');
ALTER TABLE inside_seventeen ADD CONSTRAINT inside_seventeen_title_len CHECK (char_length(title) <= 200);
ALTER TABLE inside_seventeen ADD CONSTRAINT inside_seventeen_original_len CHECK (char_length(original) <= 200);

-- 操作稽核，比照 dk_time
ALTER TABLE inside_seventeen ADD COLUMN updated_by UUID REFERENCES auth.users(id);
CREATE TRIGGER inside_seventeen_set_updated BEFORE INSERT OR UPDATE ON inside_seventeen
  FOR EACH ROW EXECUTE FUNCTION set_updated_by_and_at();

CREATE TRIGGER inside_seventeen_audit AFTER INSERT OR UPDATE OR DELETE ON inside_seventeen
  FOR EACH ROW EXECUTE FUNCTION log_cms_audit();

-- Storage bucket，比照 dk_time
INSERT INTO storage.buckets (id, name, public)
VALUES ('inside-seventeen', 'inside-seventeen', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Anyone can read inside-seventeen bucket" ON storage.objects
  FOR SELECT USING (bucket_id = 'inside-seventeen');

CREATE POLICY "Authenticated can insert inside-seventeen bucket" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'inside-seventeen');
CREATE POLICY "Authenticated can update inside-seventeen bucket" ON storage.objects
  FOR UPDATE TO authenticated USING (bucket_id = 'inside-seventeen');
CREATE POLICY "Authenticated can delete inside-seventeen bucket" ON storage.objects
  FOR DELETE TO authenticated USING (bucket_id = 'inside-seventeen');

-- site_settings 文案（區塊標題），比照 dk_time
INSERT INTO site_settings (key, value) VALUES
(
  'inside_seventeen',
  $json${
    "title": "INSIDE SEVENTEEN"
  }$json$::jsonb
)
ON CONFLICT (key) DO NOTHING;
