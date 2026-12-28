/**
 * CMS 列表頁共用的「真分頁」：用 Supabase .range() 做資料庫層 LIMIT/OFFSET，
 * 不是撈全部資料後在前端切頁。搜尋也是用 ilike 丟給資料庫做，同樣不是前端 filter。
 */
export function useCmsPage({ table, select, order = [], pageSize = 20, searchColumns = [] }) {
  const supabase = useSupabase()

  const rows = ref([])
  const page = ref(1)
  const totalCount = ref(0)
  const pending = ref(false)
  const message = ref('')
  const search = ref('')

  const totalPages = computed(() => Math.max(1, Math.ceil(totalCount.value / pageSize)))

  function buildQuery() {
    let query = supabase.from(table).select(select, { count: 'exact' })

    const needle = search.value.trim().replace(/[%,]/g, '')
    if (needle && searchColumns.length) {
      query = query.or(searchColumns.map(col => `${col}.ilike.%${needle}%`).join(','))
    }

    for (const { column, ascending = true } of order) {
      query = query.order(column, { ascending })
    }

    const from = (page.value - 1) * pageSize
    const to = from + pageSize - 1
    return query.range(from, to)
  }

  async function fetchPage() {
    pending.value = true
    message.value = ''
    const { data, error, count } = await buildQuery()
    pending.value = false

    if (error) {
      message.value = toCmsErrorMessage(error)
      rows.value = []
      totalCount.value = 0
      return
    }
    rows.value = data || []
    totalCount.value = count ?? 0
  }

  async function load() {
    page.value = 1
    await fetchPage()
  }

  async function goToPage(n) {
    const target = Math.min(Math.max(1, n), totalPages.value)
    if (target === page.value) return
    page.value = target
    await fetchPage()
    if (import.meta.client) window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  watch(search, () => { load() })

  return { rows, page, totalCount, totalPages, pending, message, search, pageSize, load, goToPage, reload: fetchPage }
}
