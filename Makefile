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

db-reset: ## 重置資料庫並重新套用 migrations
	$(SUPABASE) db reset

db-logs: ## 查看本機 Supabase 容器 log
	$(SUPABASE) logs
