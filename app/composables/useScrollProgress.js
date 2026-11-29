/**
 * 元素的捲動進度：元素頂端碰到視窗頂端為 0，元素底端碰到視窗底端為 1
 * 搭配 sticky 子元素使用（section 拉高，內層 sticky 固定一個畫面）
 *
 * @param {import('vue').Ref<HTMLElement | null>} target
 * @returns {{ progress: Readonly<import('vue').Ref<number>>, inView: Readonly<import('vue').Ref<boolean>> }}
 */
export function useScrollProgress(target) {
  const progress = ref(0)
  const inView = ref(true)
  let frame = 0

  const measure = () => {
    frame = 0
    const element = target.value
    if (!element) return
    const { top, bottom, height } = element.getBoundingClientRect()
    progress.value = clamp(-top / Math.max(1, height - window.innerHeight))
    inView.value = bottom > 0 && top < window.innerHeight
  }

  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(measure)
  }

  onMounted(() => {
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    measure()
  })

  onBeforeUnmount(() => {
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', schedule)
    cancelAnimationFrame(frame)
  })

  return { progress: readonly(progress), inView: readonly(inView) }
}
