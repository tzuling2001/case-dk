-- 暫時還原：移除登入驗證機制，RLS 寫入權限改回開放
-- 原因：登入/註冊流程要重新設計，先清空舊的設定從頭來過

-- milestones
DROP POLICY IF EXISTS "Authenticated can insert milestones" ON milestones;
DROP POLICY IF EXISTS "Authenticated can update milestones" ON milestones;
DROP POLICY IF EXISTS "Authenticated can delete milestones" ON milestones;

CREATE POLICY "Anyone can insert milestones" ON milestones
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Anyone can update milestones" ON milestones
  FOR UPDATE USING (true);

CREATE POLICY "Anyone can delete milestones" ON milestones
  FOR DELETE USING (true);

-- covers
DROP POLICY IF EXISTS "Authenticated can insert covers" ON covers;
DROP POLICY IF EXISTS "Authenticated can update covers" ON covers;
DROP POLICY IF EXISTS "Authenticated can delete covers" ON covers;

CREATE POLICY "Anyone can insert covers" ON covers
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Anyone can update covers" ON covers
  FOR UPDATE USING (true);

CREATE POLICY "Anyone can delete covers" ON covers
  FOR DELETE USING (true);

-- site_settings
DROP POLICY IF EXISTS "Authenticated can insert site settings" ON site_settings;
DROP POLICY IF EXISTS "Authenticated can update site settings" ON site_settings;

CREATE POLICY "Anyone can insert site settings" ON site_settings
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Anyone can update site settings" ON site_settings
  FOR UPDATE USING (true);
