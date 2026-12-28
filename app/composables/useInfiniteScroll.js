/**
 * 捲到接近列表底部時載入下一批
 *
 * @param {import('vue').Ref<HTMLElement | null>} sentinel 放在列表後面的標記元素
 * @param {() => Promise<boolean>} loadNext 載入下一批，回傳是否有新資料
 */
export function useInfiniteScroll(sentinel, loadNext) {
  let observer = null

  const onIntersect = async ([entry]) => {
    if (!entry.isIntersecting || !(await loadNext())) return
    // 載入後標記可能還在範圍內（畫面很高時），重新觀察才會再觸發；載入失敗則等下次捲動
    await nextTick()
    if (!observer || !sentinel.value) return
    observer.unobserve(sentinel.value)
    observer.observe(sentinel.value)
  }

  onMounted(() => {
    if (!sentinel.value) return
    observer = new IntersectionObserver(onIntersect, { rootMargin: '400px 0px' })
    observer.observe(sentinel.value)
  })
  onBeforeUnmount(() => {
    observer?.disconnect()
    observer = null
  })
}
