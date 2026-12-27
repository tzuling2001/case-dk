-- live_recaps.description 前台完全沒有使用（/live-recap 的 select 不含此欄位），CMS 也不再需要，直接移除。
ALTER TABLE live_recaps DROP COLUMN IF EXISTS description;
