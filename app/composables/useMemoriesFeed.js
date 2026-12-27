/** 第一批與每次續載的筆數；12 可被 2／3／4 欄整除，格子不會缺一角 */
export const MEMORIES_PAGE_SIZE = 12

/**
 * 前台 Memories 列表：SSR／generate 只抓第一批。
 * 元件在觸發位置 emit loadMore 後，由父層呼叫 loadMore，再把新的 items 傳回去。
 * useSupabase() 必須在任何 await 之前呼叫。
 */
export async function useMemoriesFeed({ key, table, select, mapItem, pageSize = MEMORIES_PAGE_SIZE }) {
  const supabase = useSupabase()

  const { data } = await useAsyncData(
    key,
    async () => {
      const { data, error, count } = await supabase
        .from(table)
        .select(select, { count: 'exact' })
        .order('date', { ascending: false })
        .order('id', { ascending: false })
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
    const { data: nextRows, error } = await supabase
      .from(table)
      .select(select)
      .order('date', { ascending: false })
      .order('id', { ascending: false })
      .range(from, from + pageSize - 1)
    loadingMore.value = false

    if (error) return

    const batch = nextRows || []
    extraRows.value = [...extraRows.value, ...batch]
    if (batch.length < pageSize) exhausted.value = true
  }

  return { items, hasMore, loadingMore, loadMore }
}
