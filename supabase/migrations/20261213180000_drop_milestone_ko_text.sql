-- 移除韓文對照欄位：前台/後台皆未完成採用，先刪除簡化資料結構
ALTER TABLE milestones DROP COLUMN IF EXISTS ko_text;
