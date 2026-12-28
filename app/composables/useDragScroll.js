/**
 * 用滑鼠拖曳捲動橫向捲動區；觸控與觸控板維持瀏覽器原生的捲動
 *
 * @param {import('vue').Ref<HTMLElement | null>} target overflow-x: auto 的元素
 * @returns {{ dragging: Readonly<import('vue').Ref<boolean>> }}
 */
export function useDragScroll(target) {
  const dragging = ref(false)
  let start = null

  const onMove = (event) => {
    target.value.scrollLeft = start.scrollLeft - (event.clientX - start.x)
  }

  const onEnd = () => {
    dragging.value = false
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerup', onEnd)
    window.removeEventListener('pointercancel', onEnd)
  }

  const onStart = (event) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return
    // 避免選取文字或把圖片拖出來
    event.preventDefault()
    start = { x: event.clientX, scrollLeft: target.value.scrollLeft }
    dragging.value = true
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onEnd)
    window.addEventListener('pointercancel', onEnd)
  }

  onMounted(() => target.value?.addEventListener('pointerdown', onStart))
  onBeforeUnmount(() => {
    target.value?.removeEventListener('pointerdown', onStart)
    onEnd()
  })

  return { dragging: readonly(dragging) }
}
