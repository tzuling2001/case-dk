-- P0-3：posts 表允許 author_id IS NULL 的匿名寫入，且前台從未使用，直接移除
DROP TABLE IF EXISTS posts;
