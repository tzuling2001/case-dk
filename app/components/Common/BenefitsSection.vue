<script setup>
const props = defineProps({
  items: { type: Array, default: () => [] },
  baseTop: { type: Number, required: true },
})

function itemKey(item, i) {
  return item.id ?? i
}

const titleHeights = ref(new Map())
const wrapperEls = new Map()

function updateTitleHeight(el, key) {
  const height = el.querySelector('[data-offset-title]')?.offsetHeight ?? 0
  if (titleHeights.value.get(key) === height) return
  titleHeights.value.set(key, height)
  titleHeights.value = new Map(titleHeights.value)
}

const resizeObserver = import.meta.client
  ? new ResizeObserver((entries) => {
      for (const entry of entries) {
        updateTitleHeight(entry.target, entry.target.__offsetKey)
      }
    })
  : null

function observeWrapper(el, key) {
  if (!el) return
  el.__offsetKey = key
  wrapperEls.set(key, el)
  updateTitleHeight(el, key)
  resizeObserver?.observe(el)
}

const offsets = computed(() => {
  const titles = props.items.map((item, i) => titleHeights.value.get(itemKey(item, i)) ?? 0)
  return titles.map((_, i) => titles.slice(0, i).reduce((sum, h) => sum + h, 0))
})

onMounted(() => {
  document.fonts?.ready.then(() => {
    for (const [key, el] of wrapperEls) {
      updateTitleHeight(el, key)
    }
  })
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
})
</script>

<template>
  <div class="relative w-full">
    <template v-if="items.length">
      <div
        v-for="(item, i) in items"
        :key="itemKey(item, i)"
        :ref="el => observeWrapper(el, itemKey(item, i))"
        :class="i === items.length - 1 ? 'relative' : 'sticky'"
        :style="
          i === items.length - 1
            ? { zIndex: i + 1 }
            : { top: `${baseTop + (offsets[i] ?? 0)}px`, zIndex: i + 1 }
        "
      >
        <slot :item="item" :index="i" />
      </div>
    </template>
    <slot v-else />
  </div>
</template>
