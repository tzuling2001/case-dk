/**
 * 依序進場：帶有 data-reveal 的元素進入畫面時加上 is-in，同一組同時、不同組依序
 * 只負責判斷時機（延遲寫在 --reveal-delay）；起始狀態與動畫由元件的 CSS 決定
 *
 * @param {import('vue').Ref<HTMLElement | null>} root 項目的外層
 * @param {() => unknown[]} items 項目資料，變多時會接著觀察新的項目
 * @param {object} options
 * @param {(el: HTMLElement) => number} options.groupOf 分組依據，數字小的先出現；例如 offsetTop 代表同一排
 * @param {number} [options.stagger] 每組間隔（毫秒）
 */
export function useStaggerReveal(root, items, { groupOf, stagger = 120 }) {
  let observer = null
  // 下一組最早可以開始的時間；分批出現的組會接在前一組後面，不會搶先
  let nextStart = 0

  const reveal = (entries) => {
    const entered = entries
      .filter(({ isIntersecting }) => isIntersecting)
      .map(({ target }) => ({ el: target, group: groupOf(target) }))
    if (!entered.length) return

    const groups = [...new Set(entered.map(({ group }) => group))].sort((a, b) => a - b)
    const now = performance.now()
    const start = Math.max(now, nextStart)
    nextStart = start + groups.length * stagger

    entered.forEach(({ el, group }) => {
      el.style.setProperty('--reveal-delay', `${Math.round(start - now + groups.indexOf(group) * stagger)}ms`)
      el.classList.add('is-in')
      observer.unobserve(el)
    })
  }

  // 已經在觀察的項目重複 observe 不會有作用
  const observeNew = () =>
    root.value?.querySelectorAll('[data-reveal]:not(.is-in)').forEach((el) => observer?.observe(el))

  onMounted(() => {
    observer = new IntersectionObserver(reveal, { rootMargin: '0px 0px -5% 0px' })
    observeNew()
  })
  watch(() => items().length, observeNew, { flush: 'post' })
  onBeforeUnmount(() => {
    observer?.disconnect()
    observer = null
  })
}
