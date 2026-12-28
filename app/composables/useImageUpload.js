/**
 * 上傳圖片到 Supabase Storage，回傳公開網址
 *
 * @param {() => { bucket: string, maxSize?: number }} options maxSize 有值時先縮圖並轉 WebP
 * @returns {(file: File) => Promise<{ url: string, error: string }>} error 是可以直接顯示的訊息，成功時為空字串
 */
export function useImageUpload(options) {
  const supabase = useSupabase()

  return async (file) => {
    if (!file?.type.startsWith('image/')) return { url: '', error: '請選擇圖片檔案' }

    const { bucket, maxSize } = options()
    let source = file
    if (maxSize) {
      try {
        source = await shrinkImage(file, maxSize)
      } catch (error) {
        console.error(error)
        return { url: '', error: '這個圖片格式無法處理，請改用 JPG、PNG 或 WebP' }
      }
    }

    const ext = source.name.split('.').pop()
    const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
    const { error } = await supabase.storage.from(bucket).upload(path, source)
    if (error) return { url: '', error: toCmsErrorMessage(error) }

    return { url: supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl, error: '' }
  }
}
