-- 翻唱／Memories 影片資料
CREATE TABLE covers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  date TEXT NOT NULL,
  title TEXT NOT NULL,
  original TEXT DEFAULT '',
  video_id TEXT,
  thumb TEXT,
  url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX covers_date_idx ON covers (date DESC);

ALTER TABLE covers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view covers" ON covers
  FOR SELECT USING (true);

CREATE POLICY "Anyone can insert covers" ON covers
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Anyone can update covers" ON covers
  FOR UPDATE USING (true);

CREATE POLICY "Anyone can delete covers" ON covers
  FOR DELETE USING (true);

-- 初始資料（沿用 app/data/media.js 的 covers）
INSERT INTO covers (date, title, original, video_id) VALUES
('2025-12-14', 'Die With A Smile', 'Lady Gaga & Bruno Mars · with Seungkwan', '04GSqsX0S50'),
('2025-08-10', 'Universe', '大聲 D-LITE', 'dzXy8lA0qeA'),
('2025-06-20', 'Butter-Fly', '和田光司', '0nOpfN3NWnA'),
('2024-11-10', 'Lost Stars', 'Adam Levine', 'LfOe8NCCrQo'),
('2024-06-29', 'HAPPY', 'DAY6', '4cIniILXP7I'),
('2024-03-18', 'Sequel · 결국 아무것도 알 수 없었지만', 'LUCY', 'd6ZY8MH3L-A'),
('2023-06-26', 'Betelgeuse · ベテルギウス', '優里', 'v9lZPRg71Tk'),
('2023-02-17', 'Amusement Park · 놀이공원', 'BAEKHYUN', 'AHRdy7rC5o8'),
('2022-09-16', 'A Journey · 행운을 빌어 줘', '元弼 WONPIL', 'FcACC2nLArk'),
('2020-02-14', 'The Road · 길', 'Paul Kim', 'fdMS5HTQGX4'),
('2017-08-06', 'We Gonna Make It Shine · 2017 ver.', 'SEVENTEEN Vocal Team', 'B_s81YkMlUU'),
('2017-06-18', 'She Didn''t Love Me · 사랑했던걸까', '梁多一', 'v3UW6oTw_ks'),
('2015-05-09', 'Because of You · Acoustic Ver. 2', 'After School · Vocal Team', 'wLnycqPxMSA'),
('2015-03-20', 'Because of You · Acoustic Ver. 1', 'After School', 'nbPr4KeBsu4');
