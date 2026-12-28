-- 手機版里程碑 List 只顯示後台勾選的項目（上限 15 筆由後台控制，見 app/utils/milestoneMobile.js）
-- 只影響手機 List；Overview 與桌面版仍顯示全部

ALTER TABLE milestones
  ADD COLUMN IF NOT EXISTS show_on_mobile BOOLEAN NOT NULL DEFAULT false;
