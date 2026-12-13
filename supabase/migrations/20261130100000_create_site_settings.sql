-- 網站單例文案（Header 導覽、時間軸文字、Memories 文案）
-- 每個 key 對應一段 jsonb，由後台 /cms/site 編輯
CREATE TABLE site_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

-- 與 milestones 相同的政策（後台尚未登入驗證，之後需收緊）
CREATE POLICY "Anyone can view site settings" ON site_settings
  FOR SELECT USING (true);

CREATE POLICY "Anyone can insert site settings" ON site_settings
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Anyone can update site settings" ON site_settings
  FOR UPDATE USING (true);

-- 初始內容（沿用原本寫死在前台的文字）
INSERT INTO site_settings (key, value) VALUES
(
  'header',
  $json${
    "title": "Until the Lilies Bloom",
    "social": {
      "instagram": "https://www.instagram.com/__jennie__318/",
      "title": "@__jennie__318"
    },
    "nav": [
      { "title": "Lee Seok Min", "type": "", "value": "lee-seok-min" },
      { "title": "Live Recap", "type": "link", "value": "/live-recap" },
      { "title": "Covers", "type": "link", "value": "/covers" },
      { "title": "Photos", "type": "link", "value": "/photos" },
      { "title": "DK TIME", "type": "link", "value": "/dk-time" }
    ]
  }$json$::jsonb
),
(
  'timeline',
  $json${
    "years": [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026],
    "marks": { "prefix": "Marks of", "count": "11", "suffix": "years" },
    "views": ["List", "Overview"]
  }$json$::jsonb
),
(
  'memories',
  $json${
    "title": "Memories",
    "of": "of",
    "name": "DOKYEOM",
    "footer_left": "Dokyeom Archive",
    "footer_right": "1997.02.18",
    "scroll": "Scroll"
  }$json$::jsonb
)
ON CONFLICT (key) DO NOTHING;
