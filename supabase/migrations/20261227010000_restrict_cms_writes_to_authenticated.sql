-- P0-1/P0-2：後台加上登入驗證後，RLS 寫入政策改回僅限已登入管理者
-- SELECT 全部維持公開（前台 SSG 讀取需要），涵蓋目前 /cms 會寫入的所有資料表與 storage bucket。
-- 正式環境（雲端 Supabase）需另外關閉公開註冊，只用邀請方式建立管理者帳號。

-- milestones
DROP POLICY IF EXISTS "Anyone can insert milestones" ON milestones;
DROP POLICY IF EXISTS "Anyone can update milestones" ON milestones;
DROP POLICY IF EXISTS "Anyone can delete milestones" ON milestones;

CREATE POLICY "Authenticated can insert milestones" ON milestones
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated can update milestones" ON milestones
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated can delete milestones" ON milestones
  FOR DELETE TO authenticated USING (true);

-- covers
DROP POLICY IF EXISTS "Anyone can insert covers" ON covers;
DROP POLICY IF EXISTS "Anyone can update covers" ON covers;
DROP POLICY IF EXISTS "Anyone can delete covers" ON covers;

CREATE POLICY "Authenticated can insert covers" ON covers
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated can update covers" ON covers
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated can delete covers" ON covers
  FOR DELETE TO authenticated USING (true);

-- site_settings
DROP POLICY IF EXISTS "Anyone can insert site settings" ON site_settings;
DROP POLICY IF EXISTS "Anyone can update site settings" ON site_settings;

CREATE POLICY "Authenticated can insert site settings" ON site_settings
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated can update site settings" ON site_settings
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

-- serenade_episodes
DROP POLICY IF EXISTS "Anyone can insert serenade_episodes" ON serenade_episodes;
DROP POLICY IF EXISTS "Anyone can update serenade_episodes" ON serenade_episodes;
DROP POLICY IF EXISTS "Anyone can delete serenade_episodes" ON serenade_episodes;

CREATE POLICY "Authenticated can insert serenade_episodes" ON serenade_episodes
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated can update serenade_episodes" ON serenade_episodes
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated can delete serenade_episodes" ON serenade_episodes
  FOR DELETE TO authenticated USING (true);

-- serenade_categories
DROP POLICY IF EXISTS "Anyone can insert serenade_categories" ON serenade_categories;
DROP POLICY IF EXISTS "Anyone can update serenade_categories" ON serenade_categories;
DROP POLICY IF EXISTS "Anyone can delete serenade_categories" ON serenade_categories;

CREATE POLICY "Authenticated can insert serenade_categories" ON serenade_categories
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated can update serenade_categories" ON serenade_categories
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated can delete serenade_categories" ON serenade_categories
  FOR DELETE TO authenticated USING (true);

-- live_recaps
DROP POLICY IF EXISTS "Anyone can insert live_recaps" ON live_recaps;
DROP POLICY IF EXISTS "Anyone can update live_recaps" ON live_recaps;
DROP POLICY IF EXISTS "Anyone can delete live_recaps" ON live_recaps;

CREATE POLICY "Authenticated can insert live_recaps" ON live_recaps
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated can update live_recaps" ON live_recaps
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated can delete live_recaps" ON live_recaps
  FOR DELETE TO authenticated USING (true);

-- storage buckets：milestones / serenade / covers / live-recaps / videos
DROP POLICY IF EXISTS "Anyone can insert milestones bucket" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can update milestones bucket" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can delete milestones bucket" ON storage.objects;

CREATE POLICY "Authenticated can insert milestones bucket" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'milestones');
CREATE POLICY "Authenticated can update milestones bucket" ON storage.objects
  FOR UPDATE TO authenticated USING (bucket_id = 'milestones');
CREATE POLICY "Authenticated can delete milestones bucket" ON storage.objects
  FOR DELETE TO authenticated USING (bucket_id = 'milestones');

DROP POLICY IF EXISTS "Anyone can insert serenade bucket" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can update serenade bucket" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can delete serenade bucket" ON storage.objects;

CREATE POLICY "Authenticated can insert serenade bucket" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'serenade');
CREATE POLICY "Authenticated can update serenade bucket" ON storage.objects
  FOR UPDATE TO authenticated USING (bucket_id = 'serenade');
CREATE POLICY "Authenticated can delete serenade bucket" ON storage.objects
  FOR DELETE TO authenticated USING (bucket_id = 'serenade');

DROP POLICY IF EXISTS "Anyone can insert covers bucket" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can update covers bucket" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can delete covers bucket" ON storage.objects;

CREATE POLICY "Authenticated can insert covers bucket" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'covers');
CREATE POLICY "Authenticated can update covers bucket" ON storage.objects
  FOR UPDATE TO authenticated USING (bucket_id = 'covers');
CREATE POLICY "Authenticated can delete covers bucket" ON storage.objects
  FOR DELETE TO authenticated USING (bucket_id = 'covers');

DROP POLICY IF EXISTS "Anyone can insert live-recaps bucket" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can update live-recaps bucket" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can delete live-recaps bucket" ON storage.objects;

CREATE POLICY "Authenticated can insert live-recaps bucket" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'live-recaps');
CREATE POLICY "Authenticated can update live-recaps bucket" ON storage.objects
  FOR UPDATE TO authenticated USING (bucket_id = 'live-recaps');
CREATE POLICY "Authenticated can delete live-recaps bucket" ON storage.objects
  FOR DELETE TO authenticated USING (bucket_id = 'live-recaps');

DROP POLICY IF EXISTS "Anyone can insert videos bucket" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can update videos bucket" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can delete videos bucket" ON storage.objects;

CREATE POLICY "Authenticated can insert videos bucket" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'videos');
CREATE POLICY "Authenticated can update videos bucket" ON storage.objects
  FOR UPDATE TO authenticated USING (bucket_id = 'videos');
CREATE POLICY "Authenticated can delete videos bucket" ON storage.objects
  FOR DELETE TO authenticated USING (bucket_id = 'videos');
