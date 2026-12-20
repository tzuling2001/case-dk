/**
 * 元素的寬高（ResizeObserver）；掛載前為 0
 *
 * @param {import('vue').Ref<HTMLElement | null>} target
 */
export function useElementSize(target) {
  const size = ref({ width: 0, height: 0 })
  let observer

  onMounted(() => {
    observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      size.value = { width, height }
    })
    if (target.value) observer.observe(target.value)
  })

  onBeforeUnmount(() => observer?.disconnect())

  return readonly(size)
}
