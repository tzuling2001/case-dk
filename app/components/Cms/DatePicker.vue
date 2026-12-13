<script setup>
const props = defineProps({
  modelValue: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['update:modelValue'])

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六']
const MONTHS = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']

const open = ref(false)
const view = ref('days') // 'days' | 'months' | 'years'
const root = ref(null)

function parse(value) {
  if (!value) return null
  const [y, m, d] = value.split('-').map(Number)
  if (!y || !m || !d) return null
  return { y, m, d }
}

function pad(n) {
  return String(n).padStart(2, '0')
}

function toValue(y, m, d) {
  return `${y}-${pad(m)}-${pad(d)}`
}

const selected = computed(() => parse(props.modelValue))

const today = new Date()
const viewYear = ref(selected.value?.y ?? today.getFullYear())
const viewMonth = ref(selected.value?.m ?? today.getMonth() + 1)

watch(() => props.modelValue, (value) => {
  const parsed = parse(value)
  if (parsed) {
    viewYear.value = parsed.y
    viewMonth.value = parsed.m
  }
})

const label = computed(() => {
  const s = selected.value
  return s ? `${s.y} / ${pad(s.m)} / ${pad(s.d)}` : ''
})

const monthLabel = computed(() => `${viewYear.value} 年 ${viewMonth.value} 月`)

const yearRangeStart = computed(() => Math.floor((viewYear.value - 1) / 12) * 12 + 1)
const yearRange = computed(() =>
  Array.from({ length: 12 }, (_, i) => yearRangeStart.value + i),
)

const days = computed(() => {
  const firstOfMonth = new Date(viewYear.value, viewMonth.value - 1, 1)
  const startOffset = firstOfMonth.getDay()
  const daysInMonth = new Date(viewYear.value, viewMonth.value, 0).getDate()
  const daysInPrevMonth = new Date(viewYear.value, viewMonth.value - 1, 0).getDate()

  const cells = []
  for (let i = startOffset - 1; i >= 0; i--) {
    cells.push({ y: viewYear.value, m: viewMonth.value - 1, d: daysInPrevMonth - i, outside: true })
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ y: viewYear.value, m: viewMonth.value, d, outside: false })
  }
  while (cells.length % 7 !== 0 || cells.length < 42) {
    const last = cells[cells.length - 1]
    const next = last.d + 1
    cells.push({ y: viewYear.value, m: viewMonth.value + 1, d: next, outside: true })
    if (cells.length >= 42) break
  }
  return cells
})

function isSelected(cell) {
  const s = selected.value
  if (!s) return false
  const norm = normalizeMonth(cell.y, cell.m)
  return s.y === norm.y && s.m === norm.m && s.d === cell.d
}

function isToday(cell) {
  const norm = normalizeMonth(cell.y, cell.m)
  return (
    today.getFullYear() === norm.y
    && today.getMonth() + 1 === norm.m
    && today.getDate() === cell.d
  )
}

function normalizeMonth(y, m) {
  if (m < 1) return { y: y - 1, m: 12 }
  if (m > 12) return { y: y + 1, m: 1 }
  return { y, m }
}

function prevMonth() {
  const norm = normalizeMonth(viewYear.value, viewMonth.value - 1)
  viewYear.value = norm.y
  viewMonth.value = norm.m
}

function nextMonth() {
  const norm = normalizeMonth(viewYear.value, viewMonth.value + 1)
  viewYear.value = norm.y
  viewMonth.value = norm.m
}

function prevYear() {
  viewYear.value -= 1
}

function nextYear() {
  viewYear.value += 1
}

function prevYearRange() {
  viewYear.value -= 12
}

function nextYearRange() {
  viewYear.value += 12
}

function headerBack() {
  if (view.value === 'days') view.value = 'months'
  else if (view.value === 'months') view.value = 'years'
}

function pickMonth(m) {
  viewMonth.value = m
  view.value = 'days'
}

function pickYear(y) {
  viewYear.value = y
  view.value = 'months'
}

function pick(cell) {
  const norm = normalizeMonth(cell.y, cell.m)
  emit('update:modelValue', toValue(norm.y, norm.m, cell.d))
  open.value = false
}

function pickToday() {
  emit('update:modelValue', toValue(today.getFullYear(), today.getMonth() + 1, today.getDate()))
  viewYear.value = today.getFullYear()
  viewMonth.value = today.getMonth() + 1
  open.value = false
}

function clear() {
  emit('update:modelValue', '')
  open.value = false
}

function toggle() {
  open.value = !open.value
  if (open.value) view.value = 'days'
}

function onClickOutside(event) {
  if (root.value && !root.value.contains(event.target)) {
    open.value = false
  }
}

onMounted(() => document.addEventListener('mousedown', onClickOutside))
onBeforeUnmount(() => document.removeEventListener('mousedown', onClickOutside))
</script>

<template>
  <div ref="root" class="relative">
    <button
      type="button"
      class="flex w-full items-center justify-between border border-[#d4d4d4] bg-white px-3 py-2 text-left outline-none transition-colors focus:border-[#171717]"
      @click="toggle"
    >
      <span :class="label ? 'text-[#171717]' : 'text-[#a3a3a3]'">
        {{ label || '選擇日期' }}
      </span>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        class="h-4 w-4 shrink-0 text-[#a3a3a3]"
      >
        <rect x="3" y="4.5" width="18" height="16" rx="1" />
        <path d="M3 9.5h18" />
        <path d="M8 3v3M16 3v3" />
      </svg>
    </button>

    <div
      v-if="open"
      class="absolute left-0 top-[calc(100%+4px)] z-50 w-full border border-[#d4d4d4] bg-white p-3 shadow-lg"
    >
      <!-- 日期檢視 -->
      <template v-if="view === 'days'">
        <div class="flex items-center justify-between pb-2">
          <button
            type="button"
            class="px-2 py-1 text-sm text-[#525252] transition-colors hover:text-[#171717]"
            @click="prevMonth"
          >
            ←
          </button>
          <button
            type="button"
            class="text-base font-medium text-[#171717] transition-opacity hover:opacity-70"
            @click="headerBack"
          >
            {{ monthLabel }}
          </button>
          <button
            type="button"
            class="px-2 py-1 text-sm text-[#525252] transition-colors hover:text-[#171717]"
            @click="nextMonth"
          >
            →
          </button>
        </div>

        <div class="grid grid-cols-7 gap-1 text-center text-xs text-[#a3a3a3]">
          <span v-for="wd in WEEKDAYS" :key="wd" class="py-1">{{ wd }}</span>
        </div>

        <div class="grid grid-cols-7 gap-1">
          <button
            v-for="(cell, idx) in days"
            :key="idx"
            type="button"
            class="py-2 text-sm transition-colors"
            :class="[
              cell.outside ? 'text-[#d4d4d4]' : 'text-[#171717]',
              isSelected(cell)
                ? 'bg-[#171717] text-white'
                : isToday(cell)
                  ? 'border border-[#171717]'
                  : 'hover:bg-[#f5f5f5]',
            ]"
            @click="pick(cell)"
          >
            {{ cell.d }}
          </button>
        </div>

        <div class="mt-2 flex items-center justify-between border-t border-[#e5e5e5] pt-2 text-sm">
          <button type="button" class="text-[#525252] transition-colors hover:text-[#171717]" @click="clear">
            清除
          </button>
          <button type="button" class="text-[#525252] transition-colors hover:text-[#171717]" @click="pickToday">
            今天
          </button>
        </div>
      </template>

      <!-- 月份檢視 -->
      <template v-else-if="view === 'months'">
        <div class="flex items-center justify-between pb-2">
          <button
            type="button"
            class="px-2 py-1 text-sm text-[#525252] transition-colors hover:text-[#171717]"
            @click="prevYear"
          >
            ←
          </button>
          <button
            type="button"
            class="text-base font-medium text-[#171717] transition-opacity hover:opacity-70"
            @click="headerBack"
          >
            {{ viewYear }} 年
          </button>
          <button
            type="button"
            class="px-2 py-1 text-sm text-[#525252] transition-colors hover:text-[#171717]"
            @click="nextYear"
          >
            →
          </button>
        </div>

        <div class="grid grid-cols-3 gap-1">
          <button
            v-for="(m, idx) in MONTHS"
            :key="m"
            type="button"
            class="py-2 text-sm transition-colors"
            :class="viewMonth === idx + 1 ? 'bg-[#171717] text-white' : 'text-[#171717] hover:bg-[#f5f5f5]'"
            @click="pickMonth(idx + 1)"
          >
            {{ m }}
          </button>
        </div>
      </template>

      <!-- 年份檢視 -->
      <template v-else>
        <div class="flex items-center justify-between pb-2">
          <button
            type="button"
            class="px-2 py-1 text-sm text-[#525252] transition-colors hover:text-[#171717]"
            @click="prevYearRange"
          >
            ←
          </button>
          <span class="text-base font-medium text-[#171717]">
            {{ yearRange[0] }} - {{ yearRange[yearRange.length - 1] }}
          </span>
          <button
            type="button"
            class="px-2 py-1 text-sm text-[#525252] transition-colors hover:text-[#171717]"
            @click="nextYearRange"
          >
            →
          </button>
        </div>

        <div class="grid grid-cols-3 gap-1">
          <button
            v-for="y in yearRange"
            :key="y"
            type="button"
            class="py-2 text-sm transition-colors"
            :class="viewYear === y ? 'bg-[#171717] text-white' : 'text-[#171717] hover:bg-[#f5f5f5]'"
            @click="pickYear(y)"
          >
            {{ y }}
          </button>
        </div>
      </template>
    </div>
  </div>
</template>
