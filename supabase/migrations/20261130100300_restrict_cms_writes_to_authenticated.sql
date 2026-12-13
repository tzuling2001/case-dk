-- P0-2：收緊 RLS，milestones / covers / site_settings 的寫入僅限已登入使用者
-- SELECT 維持公開（前台讀取），正式環境需另外停用公開註冊，
-- 確保 authenticated 角色只對應受邀的後台管理者。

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
