-- P2-13：後台操作稽核。六張 CMS 可寫表都加 updated_by，由 trigger 自動帶入 auth.uid()，
-- 並由同一個 trigger 覆寫 updated_at，不再依賴應用程式自己手動塞值（site_settings 原本的寫法）。

CREATE OR REPLACE FUNCTION set_updated_by_and_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_by = auth.uid();
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- milestones
ALTER TABLE milestones ADD COLUMN updated_by UUID REFERENCES auth.users(id);
CREATE TRIGGER milestones_set_updated BEFORE INSERT OR UPDATE ON milestones
  FOR EACH ROW EXECUTE FUNCTION set_updated_by_and_at();

-- covers
ALTER TABLE covers ADD COLUMN updated_by UUID REFERENCES auth.users(id);
CREATE TRIGGER covers_set_updated BEFORE INSERT OR UPDATE ON covers
  FOR EACH ROW EXECUTE FUNCTION set_updated_by_and_at();

-- site_settings（主鍵是 key，不是 id，但 trigger 邏輯一樣）
ALTER TABLE site_settings ADD COLUMN updated_by UUID REFERENCES auth.users(id);
CREATE TRIGGER site_settings_set_updated BEFORE INSERT OR UPDATE ON site_settings
  FOR EACH ROW EXECUTE FUNCTION set_updated_by_and_at();

-- serenade_episodes
ALTER TABLE serenade_episodes ADD COLUMN updated_by UUID REFERENCES auth.users(id);
CREATE TRIGGER serenade_episodes_set_updated BEFORE INSERT OR UPDATE ON serenade_episodes
  FOR EACH ROW EXECUTE FUNCTION set_updated_by_and_at();

-- serenade_categories
ALTER TABLE serenade_categories ADD COLUMN updated_by UUID REFERENCES auth.users(id);
CREATE TRIGGER serenade_categories_set_updated BEFORE INSERT OR UPDATE ON serenade_categories
  FOR EACH ROW EXECUTE FUNCTION set_updated_by_and_at();

-- live_recaps
ALTER TABLE live_recaps ADD COLUMN updated_by UUID REFERENCES auth.users(id);
CREATE TRIGGER live_recaps_set_updated BEFORE INSERT OR UPDATE ON live_recaps
  FOR EACH ROW EXECUTE FUNCTION set_updated_by_and_at();
