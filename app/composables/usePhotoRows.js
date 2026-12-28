/**
 * 前台照片資料：SSR／generate 階段從 Supabase 讀取，依後台排序
 *
 * @param {'photos' | 'slogans'} table
 * @param {string} select
 * @param {(row: object) => object} mapRow
 */
export async function usePhotoRows(table, select, mapRow) {
  const supabase = useSupabase()

  const { data } = await useAsyncData(
    table,
    async () => {
      const { data, error } = await supabase
        .from(table)
        .select(select)
        .order('sort_order')
        .order('created_at')
        .order('id')
      if (error) throw error
      return data.map(mapRow)
    },
    { default: () => [] },
  )

  return data
}
