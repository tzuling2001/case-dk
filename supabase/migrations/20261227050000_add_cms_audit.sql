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

-- 後台操作紀錄表：記錄六張 CMS 可寫表每一筆 INSERT/UPDATE/DELETE 的操作者、時間、異動內容。
-- 只有後台管理者（authenticated）能讀；沒有任何角色能直接寫入，只能靠下面的 SECURITY DEFINER 觸發器寫入，
-- 避免有人直接呼叫 REST API 偽造或竄改操作紀錄。

CREATE TABLE cms_audit_log (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  table_name TEXT NOT NULL,
  row_id TEXT,
  action TEXT NOT NULL CHECK (action IN ('INSERT', 'UPDATE', 'DELETE')),
  actor UUID REFERENCES auth.users(id),
  changed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  old_data JSONB,
  new_data JSONB
);

CREATE INDEX cms_audit_log_changed_at_idx ON cms_audit_log (changed_at DESC);
CREATE INDEX cms_audit_log_table_name_idx ON cms_audit_log (table_name);

ALTER TABLE cms_audit_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can view audit log" ON cms_audit_log
  FOR SELECT TO authenticated USING (true);

-- 刻意不開放 INSERT/UPDATE/DELETE 政策：anon／authenticated 都無法直接寫入這張表。

CREATE OR REPLACE FUNCTION log_cms_audit()
RETURNS trigger AS $$
BEGIN
  INSERT INTO cms_audit_log (table_name, row_id, action, actor, old_data, new_data)
  VALUES (
    TG_TABLE_NAME,
    COALESCE(to_jsonb(NEW) ->> 'id', to_jsonb(NEW) ->> 'key', to_jsonb(OLD) ->> 'id', to_jsonb(OLD) ->> 'key'),
    TG_OP,
    auth.uid(),
    CASE WHEN TG_OP IN ('UPDATE', 'DELETE') THEN to_jsonb(OLD) END,
    CASE WHEN TG_OP IN ('INSERT', 'UPDATE') THEN to_jsonb(NEW) END
  );
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER milestones_audit AFTER INSERT OR UPDATE OR DELETE ON milestones
  FOR EACH ROW EXECUTE FUNCTION log_cms_audit();

CREATE TRIGGER covers_audit AFTER INSERT OR UPDATE OR DELETE ON covers
  FOR EACH ROW EXECUTE FUNCTION log_cms_audit();

CREATE TRIGGER site_settings_audit AFTER INSERT OR UPDATE OR DELETE ON site_settings
  FOR EACH ROW EXECUTE FUNCTION log_cms_audit();

CREATE TRIGGER serenade_episodes_audit AFTER INSERT OR UPDATE OR DELETE ON serenade_episodes
  FOR EACH ROW EXECUTE FUNCTION log_cms_audit();

CREATE TRIGGER serenade_categories_audit AFTER INSERT OR UPDATE OR DELETE ON serenade_categories
  FOR EACH ROW EXECUTE FUNCTION log_cms_audit();

CREATE TRIGGER live_recaps_audit AFTER INSERT OR UPDATE OR DELETE ON live_recaps
  FOR EACH ROW EXECUTE FUNCTION log_cms_audit();

-- 關聯出操作者的 email，方便後台閱讀（不用只看一串 UUID）。
-- authenticated 角色本身沒有權限直接查 auth.users，這裡用一個 view（owner 為 postgres，略過該限制）包起來，
-- 並手動 GRANT 給 authenticated、REVOKE 其他角色，等同於上面 cms_audit_log 的 RLS 規則
-- （這張 view 繞過 RLS，存取控制改用 GRANT 直接表達）。
-- 因為後台是邀請制、只有少數管理者帳號，讓管理者彼此看得到對方 email 風險可接受。
--
-- 注意：Supabase 對 public schema 新建的 table/view 預設會自動 GRANT SELECT 給 anon／authenticated／
-- service_role（ALTER DEFAULT PRIVILEGES），只 REVOKE FROM PUBLIC 擋不掉這個，一定要連 anon 一起明確 REVOKE。

CREATE VIEW cms_audit_log_view AS
SELECT
  l.id,
  l.table_name,
  l.row_id,
  l.action,
  l.actor,
  u.email AS actor_email,
  l.changed_at,
  l.old_data,
  l.new_data
FROM cms_audit_log l
LEFT JOIN auth.users u ON u.id = l.actor;

REVOKE ALL ON cms_audit_log_view FROM PUBLIC, anon, authenticated;
GRANT SELECT ON cms_audit_log_view TO authenticated;
