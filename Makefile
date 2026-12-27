.PHONY: help db-up db-down db-status db-reset db-logs

SUPABASE := supabase

help: ## 顯示可用指令
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-12s\033[0m %s\n", $$1, $$2}'

db-up: ## 啟動本機 Supabase 資料庫
	$(SUPABASE) start

db-down: ## 停止本機 Supabase 資料庫
	$(SUPABASE) stop

db-status: ## 查看本機 Supabase 狀態與連線資訊
	$(SUPABASE) status

db-reset: ## 重置本機資料庫並重新套用 migrations（⚠️ 僅限本機，會清空本機資料）
	@# supabase db reset 預設固定對本機 Docker stack 操作，不加 --remote 就不可能動到雲端；
	@# 這裡額外確認本機 stack 真的在跑，順便留一道防呆說明，不要手動在這條指令後面加 --remote。
	@$(SUPABASE) status -o json >/dev/null 2>&1 || (echo "⚠️ 本機 Supabase 未啟動，請先執行 make db-up" && exit 1)
	$(SUPABASE) db reset

db-logs: ## 查看本機 Supabase 容器 log
	$(SUPABASE) logs
