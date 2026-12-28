const toBlob = (canvas, type, quality) =>
  new Promise((resolve) => canvas.toBlob(resolve, type, quality))

/** 等比縮到長邊不超過 maxSize；原本就比較小時不放大 */
export const fitSize = ({ width, height }, maxSize) => {
  const ratio = Math.min(1, maxSize / Math.max(width, height))
  return { width: Math.round(width * ratio), height: Math.round(height * ratio) }
}

/**
 * 上傳前在瀏覽器縮圖並轉 WebP；不支援輸出 WebP 的瀏覽器（舊版 Safari）改用 JPEG
 * 瀏覽器讀不了的格式（例如部分 HEIC）會 throw，由呼叫端顯示訊息
 *
 * @param {File} file
 * @param {number} maxSize 長邊上限（px）
 * @returns {Promise<File>}
 */
export async function shrinkImage(file, maxSize) {
  const bitmap = await createImageBitmap(file)
  const { width, height } = fitSize(bitmap, maxSize)
  const canvas = Object.assign(document.createElement('canvas'), { width, height })
  canvas.getContext('2d').drawImage(bitmap, 0, 0, width, height)
  bitmap.close()

  const webp = await toBlob(canvas, 'image/webp', 0.82)
  const blob = webp?.type === 'image/webp' ? webp : await toBlob(canvas, 'image/jpeg', 0.85)
  if (!blob) throw new Error('shrinkImage: canvas.toBlob failed')

  const ext = blob.type === 'image/webp' ? 'webp' : 'jpg'
  return new File([blob], `${file.name.replace(/\.[^.]+$/, '')}.${ext}`, { type: blob.type })
}
