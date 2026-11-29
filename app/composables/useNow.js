/**
 * 定時更新的目前時間（毫秒 timestamp）
 * 初始值用 useState 從伺服器帶到前端，避免 hydration mismatch；掛載後才開始跳動
 *
 * @param {number} [intervalMs=1000]
 */
export function useNow(intervalMs = 1000) {
  const now = useState('now', () => Date.now())
  let timer

  onMounted(() => {
    now.value = Date.now()
    timer = setInterval(() => {
      now.value = Date.now()
    }, intervalMs)
  })

  onBeforeUnmount(() => clearInterval(timer))

  return readonly(now)
}
