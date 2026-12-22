-- 只保留 date/name/tag/description/url；members、duration、live_id、cover_img 目前用不到
ALTER TABLE live_recaps DROP COLUMN members;
ALTER TABLE live_recaps DROP COLUMN duration;
ALTER TABLE live_recaps DROP COLUMN live_id;
ALTER TABLE live_recaps DROP COLUMN cover_img;
