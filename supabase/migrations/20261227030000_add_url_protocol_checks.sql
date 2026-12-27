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
