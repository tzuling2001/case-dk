-- 焦點區塊的韓文對照（原本寫死在 TimeLineSection 的 FOCUS_COPY）
ALTER TABLE milestones ADD COLUMN ko_text TEXT;

UPDATE milestones
SET ko_text = E'모든 노래\n가사가 내 이야기 같다'
WHERE title = 'NERDULT · 每首歌詞都像我的故事';
