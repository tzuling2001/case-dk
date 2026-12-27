-- P1-6：資料欄位的長度與格式約束
-- date 允許 YYYY 或 YYYY-MM-DD（純文字儲存，前端仍須同步驗證）；
-- 文字欄位長度上限依現有資料實際長度抓一個寬鬆值，避免誤擋既有資料。

-- milestones
ALTER TABLE milestones ADD CONSTRAINT milestones_date_format
  CHECK (date ~ '^\d{4}(-\d{2}-\d{2})?$');
ALTER TABLE milestones ADD CONSTRAINT milestones_title_len CHECK (char_length(title) <= 200);
ALTER TABLE milestones ADD CONSTRAINT milestones_category_len CHECK (category IS NULL OR char_length(category) <= 50);
ALTER TABLE milestones ADD CONSTRAINT milestones_description_len CHECK (char_length(description) <= 1000);

-- covers
ALTER TABLE covers ADD CONSTRAINT covers_date_format
  CHECK (date ~ '^\d{4}(-\d{2}-\d{2})?$');
ALTER TABLE covers ADD CONSTRAINT covers_title_len CHECK (char_length(title) <= 200);
ALTER TABLE covers ADD CONSTRAINT covers_original_len CHECK (char_length(original) <= 200);

-- live_recaps（date 現為可空欄位，見 20261223032336）
ALTER TABLE live_recaps ADD CONSTRAINT live_recaps_date_format
  CHECK (date IS NULL OR date ~ '^\d{4}(-\d{2}-\d{2})?$');
ALTER TABLE live_recaps ADD CONSTRAINT live_recaps_name_len CHECK (char_length(name) <= 200);
ALTER TABLE live_recaps ADD CONSTRAINT live_recaps_tag_len CHECK (char_length(tag) <= 50);

-- serenade_episodes
ALTER TABLE serenade_episodes ADD CONSTRAINT serenade_episodes_date_format
  CHECK (date ~ '^\d{4}(-\d{2}-\d{2})?$');
ALTER TABLE serenade_episodes ADD CONSTRAINT serenade_episodes_title_len CHECK (char_length(title) <= 200);
