/**
 * 里程碑 Overview 的捲動換筆：畫面固定、捲動距離換算成 0～1 的進度
 * 桌面（Overview）與手機（OverviewMobile）共用
 *
 * @param {object} options
 * @param {import('vue').Ref<HTMLElement | null>} options.track 撐出捲動距離的元素
 * @param {() => number} options.count 項目數
 * @param {(count: number) => number} options.distance 捲動總距離（px）
 * @param {string} [options.start] ScrollTrigger 的 start
 * @param {(progress: number) => void} options.onProgress
 */
export function useMilestoneScrub({ track, count, distance, start = 'top center', onProgress }) {
  const { $ScrollTrigger: ScrollTrigger } = useNuxtApp()
  const trackHeight = ref('100vh')
  let trigger = null
  let setupId = 0
  // 建立完成前就要求跳轉（例如剛切換檢視）時先記著，建立後再執行
  let pending = null

  const kill = () => {
    trigger?.kill()
    trigger = null
  }

  // 項目非同步載入時會再跑一次；setupId 確保只留下最後一次建立的 trigger
  const setup = async () => {
    const id = ++setupId
    kill()
    trackHeight.value = `${window.innerHeight + distance(count())}px`
    await nextTick()
    if (id !== setupId || !track.value) return

    trigger = ScrollTrigger.create({
      trigger: track.value,
      start,
      end: 'bottom bottom',
      scrub: true,
      invalidateOnRefresh: true,
      onUpdate: (self) => onProgress(self.progress),
    })
    ScrollTrigger.refresh()
    onProgress(trigger.progress)
    if (pending) scrollToIndex(...pending)
  }

  const scrollToIndex = (index, behavior = 'smooth') => {
    if (index < 0) return
    pending = trigger ? null : [index, behavior]
    if (!trigger) return
    const ratio = index / Math.max(count() - 1, 1)
    window.scrollTo({ top: trigger.start + ratio * (trigger.end - trigger.start), behavior })
  }

  watch(count, setup)
  onMounted(setup)
  onBeforeUnmount(() => {
    setupId += 1
    kill()
  })

  return { trackHeight, scrollToIndex }
}
