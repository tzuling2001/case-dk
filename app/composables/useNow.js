/**
 * 定時更新的目前時間（毫秒 timestamp）；看不到時停止，回來時立刻換成目前時間
 * 初始值用 useState 從伺服器帶到前端，避免 hydration mismatch；掛載後才開始跳動
 *
 * @param {() => boolean} [visible] 顯示時間的元素是否在畫面上；分頁切到背景時一律停止
 * @param {number} [intervalMs=1000]
 */
export function useNow(visible = () => true, intervalMs = 1000) {
  // 各自持有一份，沒顯示的元件才不會跟著別人每秒重繪
  const now = ref(useState('now', () => Date.now()).value)
  const pageVisible = ref(true)
  let timer

  const update = () => { now.value = Date.now() }
  const syncPageVisible = () => { pageVisible.value = !document.hidden }

  onMounted(() => {
    update()
    syncPageVisible()
    document.addEventListener('visibilitychange', syncPageVisible)
    watch(() => visible() && pageVisible.value, (running) => {
      clearInterval(timer)
      if (!running) return
      update()
      timer = setInterval(update, intervalMs)
    }, { immediate: true })
  })

  onBeforeUnmount(() => {
    clearInterval(timer)
    document.removeEventListener('visibilitychange', syncPageVisible)
  })

  return readonly(now)
}
