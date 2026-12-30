/** 進場滾動的時間（毫秒） */
export const COUNTDOWN_ROLL_MS = 2500

/**
 * 倒數的剩餘時間，加上進場時從 0 滾到目前數字的階段（只播一次）
 * - idle：還沒進場，數字停在 0
 * - rolling：正在滾動；parts 固定為「停下那一刻」的數值，滾完才接得上，不會跳秒
 * - live：每秒更新；伺服器輸出與減少動態效果時一律是這個階段
 *
 * @param {() => string} target 目標時間（ISO 字串）
 * @param {() => boolean} visible 倒數是否看得到；看不到時停止更新
 */
export function useCountdown(target, visible) {
  const now = useNow(visible)
  const phase = ref('live')
  /** 滾動停下的時間；now 每秒才更新一次，還沒追上之前都用它 */
  const landingAt = ref(0)
  let timer

  const parts = computed(() => diffParts(Math.max(now.value, landingAt.value), Date.parse(target())))

  const start = () => {
    if (phase.value !== 'idle') return
    landingAt.value = Date.now() + COUNTDOWN_ROLL_MS
    phase.value = 'rolling'
    timer = setTimeout(() => { phase.value = 'live' }, COUNTDOWN_ROLL_MS)
  }

  onMounted(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    phase.value = 'idle'
    // 等 idle 的畫面先套用再開始，transition 才有起點
    watch(visible, (isVisible) => {
      if (isVisible && phase.value === 'idle') requestAnimationFrame(() => requestAnimationFrame(start))
    }, { immediate: true })
  })

  onBeforeUnmount(() => clearTimeout(timer))

  return { parts, phase: readonly(phase) }
}
