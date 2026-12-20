-- 測試用：回填一筆 Spotify 連結的集數資料，驗證 serenade_episodes 的 url 欄位
-- 放 Spotify 連結時，前台 toEmbedSrc() 能正確判斷網域、改組 Spotify 的內嵌播放網址
INSERT INTO serenade_episodes (source, date, title, url, thumb, sort_order) VALUES
('專輯紀錄 · ORDINARY NOTES', '2026-02-20', 'Ordinary Notes #Spotify Test | 도겸X승관 (SEVENTEEN)', 'https://open.spotify.com/album/3y4DPsgAsvEMFLrm4yHmG7?utm_source=generator&si=988b97ce085a4582', 'https://i.ytimg.com/vi/LqTJoWU-r2k/hqdefault.jpg', 7);
