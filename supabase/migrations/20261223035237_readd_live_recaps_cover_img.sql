-- 為了跟 covers 的表單欄位結構對齊，把 cover_img 加回來（storage bucket live-recaps 先前已建立，沿用）
ALTER TABLE live_recaps ADD COLUMN cover_img TEXT;
