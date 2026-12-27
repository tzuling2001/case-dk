<script setup>
/**
 * 3×5 年份表格位：數字為 years 的索引，null 代表該格留空。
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
})

const emit = defineEmits(['select'])

const yearRows = computed(() => {
  const list = props.years.map(Number)
  return YEAR_GRID.map(row =>
    row.map(idx => (idx !== null && list[idx] != null ? list[idx] : null)),
  )
})
</script>

<template>
  <table
    class="pointer-events-auto w-full table-fixed text-center text-[10px] font-light md:w-auto md:table-auto md:border-separate md:border-spacing-x-8 md:border-spacing-y-5 md:text-sm"
    aria-label="年份"
  >
    <tbody>
      <tr v-for="(row, rowIdx) in yearRows" :key="rowIdx">
        <td v-for="(year, colIdx) in row" :key="colIdx" class="p-0 leading-none">
          <button
            v-if="year !== null"
            type="button"
            class="relative inline-block py-2.5 transition-opacity hover:opacity-60 md:py-0"
            @click="emit('select', year)"
          >
            {{ year }}
            <span
              v-if="activeYear === year"
              class="absolute left-1/2 bottom-1.5 block h-px w-5 -translate-x-1/2 bg-black md:bottom-auto md:top-[calc(100%+4px)] md:w-7"
              aria-hidden="true"
            />
          </button>
        </td>
      </tr>
    </tbody>
  </table>
</template>
