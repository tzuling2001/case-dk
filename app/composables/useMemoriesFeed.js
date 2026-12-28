/** 第一批與每次續載的筆數；12 可被 2／3／4 欄整除，格子不會缺一角 */
export const MEMORIES_PAGE_SIZE = 12

/** 預設排序：新到舊 */
const BY_DATE_DESC = [{ column: 'date', ascending: false }, { column: 'id', ascending: false }]

/**
 * 前台分批載入的列表（Covers、Live Recap、DK TIME、Photo Archive）：SSR／generate 只抓第一批。
 * 元件在觸發位置 emit loadMore 後，由父層呼叫 loadMore，再把新的 items 傳回去。
 * useSupabase() 必須在任何 await 之前呼叫。
 */
export async function useMemoriesFeed({ key, table, select, mapItem, pageSize = MEMORIES_PAGE_SIZE, order = BY_DATE_DESC }) {
  const supabase = useSupabase()
  const withOrder = (query) =>
    order.reduce((sorted, { column, ascending = true }) => sorted.order(column, { ascending }), query)

  const { data } = await useAsyncData(
    key,
    async () => {
      const { data, error, count } = await withOrder(supabase.from(table).select(select, { count: 'exact' }))
        .range(0, pageSize - 1)
      if (error) throw error
      return { rows: data || [], count: count ?? (data || []).length }
    },
    { default: () => ({ rows: [], count: 0 }) },
  )

  const extraRows = ref([])
  const loadingMore = ref(false)
  const exhausted = ref(false)

  const rows = computed(() => [...(data.value?.rows || []), ...extraRows.value])
  const items = computed(() => rows.value.map(mapItem))
  const hasMore = computed(() => {
    if (exhausted.value) return false
    return rows.value.length < (data.value?.count || 0)
  })

  async function loadMore(offset = rows.value.length) {
    if (!import.meta.client || loadingMore.value || !hasMore.value) return

    loadingMore.value = true
    const from = offset
    const { data: nextRows, error } = await withOrder(supabase.from(table).select(select))
      .range(from, from + pageSize - 1)
    loadingMore.value = false

    if (error) return

    const batch = nextRows || []
    // 第一批是建置當下的快照，之後後台若有增刪，後面幾批可能重複，用 id 去掉
    const known = new Set(rows.value.map((row) => row.id))
    extraRows.value = [...extraRows.value, ...batch.filter((row) => !known.has(row.id))]
    if (batch.length < pageSize) exhausted.value = true
  }

  return { items, hasMore, loadingMore, loadMore }
}
