<script setup>
/**
 * 手幅展示：正反面兩張一組
 * 768px 以上（Figma 25:724）：上下兩排錯開，超出畫面的部分左右拖曳；手機：單欄直排，每組滿版寬
 */
const props = defineProps({
  /** [{ id, front, back, alt }] */
  items: { type: Array, default: () => [] },
})

const numbered = computed(() => withNumber(props.items))
const rows = computed(() => splitRows(numbered.value))

const scroller = ref(null)
const { dragging } = useDragScroll(scroller)
const altOf = (item, side) => (item.alt ? `${item.alt}（${side}）` : '')
</script>

<template>
  <div>
    <ul class="space-y-8 px-8 md:hidden">
      <li v-for="item in numbered" :key="item.id">
        <div class="grid grid-cols-2 gap-0.5">
          <CommonPhotoTile class="aspect-[89/169]" :image="item.front" :alt="altOf(item, '正面')" />
          <CommonPhotoTile class="aspect-[89/169]" :image="item.back" :alt="altOf(item, '背面')" />
        </div>
        <p class="mt-1.5 text-[13px] leading-4">＃{{ item.number }}</p>
      </li>
    </ul>

    <!-- 可用鍵盤左右鍵捲動，所以要能聚焦 -->
    <div
      ref="scroller"
      role="region"
      aria-label="Slogan Project，可左右捲動"
      tabindex="0"
      class="scrollbar-none hidden overflow-x-auto overscroll-x-contain md:block"
      :class="dragging ? 'cursor-grabbing' : 'cursor-grab'"
    >
      <div class="w-max space-y-[34px] pl-[6.8vw] pr-[4.9vw]">
        <ul
          v-for="(row, rowIndex) in rows"
          :key="rowIndex"
          class="flex gap-[8vw]"
          :class="rowIndex % 2 ? 'pl-[12vw]' : ''"
        >
          <li v-for="item in row" :key="item.id" class="shrink-0">
            <div class="flex gap-0.5">
              <CommonPhotoTile
                class="aspect-[89/169] w-[14vw] lg:w-[clamp(89px,7.65vw,132px)]"
                :image="item.front"
                :alt="altOf(item, '正面')"
              />
              <CommonPhotoTile
                class="aspect-[89/169] w-[14vw] lg:w-[clamp(89px,7.65vw,132px)]"
                :image="item.back"
                :alt="altOf(item, '背面')"
              />
            </div>
            <p class="mt-1 select-none text-[13px] leading-4">＃{{ item.number }}</p>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>
