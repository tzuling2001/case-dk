-- P0-3：posts 表允許 author_id IS NULL 的匿名寫入，且前台從未使用，直接移除
DROP TABLE IF EXISTS posts;

-- P0-4：URL 欄位協定檢查，防止 javascript: / data: 等注入
-- 只允許 http(s):// 開頭，或站內 `/` 開頭（不含 `//` 開頭的 protocol-relative）路徑；允許空字串／NULL。

-- milestones
ALTER TABLE milestones ADD CONSTRAINT milestones_url_safe
  CHECK (url IS NULL OR url = '' OR url ~* '^https?://' OR url ~ '^/[^/]');
ALTER TABLE milestones ADD CONSTRAINT milestones_cover_img_safe
  CHECK (cover_img IS NULL OR cover_img = '' OR cover_img ~* '^https?://' OR cover_img ~ '^/[^/]');

-- covers
ALTER TABLE covers ADD CONSTRAINT covers_url_safe
  CHECK (url IS NULL OR url = '' OR url ~* '^https?://' OR url ~ '^/[^/]');
ALTER TABLE covers ADD CONSTRAINT covers_thumb_safe
  CHECK (thumb IS NULL OR thumb = '' OR thumb ~* '^https?://' OR thumb ~ '^/[^/]');

-- live_recaps
ALTER TABLE live_recaps ADD CONSTRAINT live_recaps_url_safe
  CHECK (url IS NULL OR url = '' OR url ~* '^https?://' OR url ~ '^/[^/]');
ALTER TABLE live_recaps ADD CONSTRAINT live_recaps_cover_img_safe
  CHECK (cover_img IS NULL OR cover_img = '' OR cover_img ~* '^https?://' OR cover_img ~ '^/[^/]');

-- serenade_episodes
ALTER TABLE serenade_episodes ADD CONSTRAINT serenade_episodes_url_safe
  CHECK (url IS NULL OR url = '' OR url ~* '^https?://' OR url ~ '^/[^/]');
ALTER TABLE serenade_episodes ADD CONSTRAINT serenade_episodes_thumb_safe
  CHECK (thumb IS NULL OR thumb = '' OR thumb ~* '^https?://' OR thumb ~ '^/[^/]');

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
