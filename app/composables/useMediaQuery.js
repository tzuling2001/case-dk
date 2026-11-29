/**
 * 監聽 media query；SSR 與掛載前一律為 false
 *
 * @example
 * const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
 */
export function useMediaQuery(query) {
  const matches = ref(false)
  let media

  const update = (event) => {
    matches.value = event.matches
  }

  onMounted(() => {
    media = window.matchMedia(query)
    matches.value = media.matches
    media.addEventListener('change', update)
  })

  onBeforeUnmount(() => media?.removeEventListener('change', update))

  return readonly(matches)
}
