<script setup>
/**
 * 3×5 年份格位：數字為 years 的索引，null 代表該格留空。
 */
const YEAR_GRID = [
  [0, 1, 2, 3, 4],
  [null, null, 5, 6, 7],
  [8, 9, 10, 11, null],
]

const props = defineProps({
  years: {
    type: Array,
    default: () => [],
  },
  activeYear: {
    type: Number,
    default: null,
  },
  /** 可以點的年份；null 代表全部 */
  availableYears: {
    type: Array,
    default: null,
  },
})

const emit = defineEmits(['select'])

const isAvailable = (year) => !props.availableYears || props.availableYears.includes(year)

const yearRows = computed(() => {
  const list = props.years.map(Number)
  return YEAR_GRID.map(row =>
    row.map(idx => (idx !== null && list[idx] != null ? list[idx] : null)),
  )
})
</script>

<template>
  <!--
    手機：5 欄等距分散（space-between），最左、最右的數字貼齊容器邊界
    桌面：固定間距，外圍留白與間距相同
  -->
  <div
    role="group"
    aria-label="年份"
    class="pointer-events-auto grid grid-cols-[repeat(5,auto)] justify-between text-[10px] font-light leading-none tabular-nums md:justify-start md:gap-x-8 md:gap-y-5 md:px-8 md:py-5 md:text-sm md:leading-none"
  >
    <template v-for="(row, rowIdx) in yearRows" :key="rowIdx">
      <div v-for="(year, colIdx) in row" :key="colIdx">
        <button
          v-if="year !== null"
          type="button"
          class="relative block py-2.5 transition-opacity enabled:hover:opacity-60 enabled:touch:opacity-60 disabled:opacity-30 md:py-0"
          :disabled="!isAvailable(year)"
          @click="emit('select', year)"
        >
          {{ year }}
          <span
            v-if="activeYear === year"
            class="absolute bottom-1.5 left-1/2 block h-px w-5 -translate-x-1/2 bg-black md:bottom-auto md:top-[calc(100%+4px)] md:w-7"
            aria-hidden="true"
          />
        </button>
      </div>
    </template>
  </div>
</template>
