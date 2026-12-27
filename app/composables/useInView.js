/**
 * 元素是否在畫面內（IntersectionObserver）；掛載前與 display: none 時為 false
 *
 * @param {import('vue').Ref<HTMLElement | null>} target
 * @param {{ once?: boolean, rootMargin?: string, threshold?: number }} [options]
 *   once：進入畫面一次後就固定為 true（進場動畫用）
 */
export function useInView(target, { once = false, rootMargin = '0px', threshold = 0 } = {}) {
  const inView = ref(false)
  let observer

  onMounted(() => {
    if (!target.value) return
    observer = new IntersectionObserver(
      ([entry]) => {
        inView.value = entry.isIntersecting
        if (once && entry.isIntersecting) observer.disconnect()
      },
      { rootMargin, threshold },
    )
    observer.observe(target.value)
  })

  onBeforeUnmount(() => observer?.disconnect())

  return readonly(inView)
}
