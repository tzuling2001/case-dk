<script setup>
import { cmsBatchSchemas } from '../../data/cmsBatchSchemas'
import { buildCmsBatchMarkdown } from './cmsBatchMarkdown'

const props = defineProps({
  // cmsBatchSchemas 的 key，例如 'covers'、'live_recaps'
  schemaKey: {
    type: String,
    required: true,
  },
})

const emit = defineEmits(['imported'])

const supabase = useSupabase()

const schema = computed(() => cmsBatchSchemas[props.schemaKey])
const markdown = computed(() => schema.value ? buildCmsBatchMarkdown(schema.value) : '')

const open = ref(false)
const copied = ref(false)

const fileInput = ref(null)
const fileName = ref('')
const parseError = ref('')
const validRows = ref([])
const rowErrors = ref([]) // [{ line, reason }]
const importing = ref(false)
const importMessage = ref('')
const importDone = ref(false)

async function copyMarkdown() {
  try {
    await navigator.clipboard.writeText(markdown.value)
    copied.value = true
    setTimeout(() => { copied.value = false }, 1500)
  }
  catch {
    copied.value = false
  }
}

function resetImportState() {
  fileName.value = ''
  parseError.value = ''
  validRows.value = []
  rowErrors.value = []
  importMessage.value = ''
  importDone.value = false
}

function openModal() {
  resetImportState()
  open.value = true
}

function closeModal() {
  open.value = false
}

function pickFile() {
  fileInput.value?.click()
}

/** 批次匯入需要用「標題」比對出 id 的欄位（目前只有小夜曲的分類），先把對照表抓回來 */
async function loadLookupMaps() {
  const maps = {}
  for (const field of schema.value.fields) {
    if (!field.lookup) continue
    const { table, match, value } = field.lookup
    const { data, error } = await supabase.from(table).select(`${match}, ${value}`)
    if (error) throw error
    maps[field.key] = new Map((data || []).map(row => [String(row[match]).trim(), row[value]]))
  }
  return maps
}

function buildRow(record, lookupMaps, errors, line) {
  const payload = {}

  for (const field of schema.value.fields) {
    const raw = (record[field.key] ?? '').trim()

    if (field.required && !raw) {
      errors.push(`第 ${line} 列：缺少必填欄位「${field.label}」(${field.key})`)
      return null
    }

    if (field.lookup) {
      if (!raw) {
        payload[field.insertKey] = null
        continue
      }
      const resolved = lookupMaps[field.key]?.get(raw)
      if (resolved === undefined) {
        errors.push(`第 ${line} 列：「${field.label}」找不到符合的「${raw}」`)
        return null
      }
      payload[field.insertKey] = resolved
      continue
    }

    const key = field.insertKey || field.key
    if (field.type === 'number') {
      payload[key] = raw ? Number(raw) || 0 : 0
    }
    else {
      payload[key] = raw || null
    }
  }

  return payload
}

async function onFileChange(event) {
  const file = event.target.files?.[0]
  event.target.value = ''
  if (!file) return

  resetImportState()
  fileName.value = file.name

  try {
    const text = await file.text()
    const { headers, records } = parseCsvText(text)

    if (!headers.length || !records.length) {
      parseError.value = 'CSV 內容是空的，或無法辨識表頭／資料列。'
      return
    }

    const lookupMaps = await loadLookupMaps()
    const errors = []
    const rows = []

    records.forEach((record, idx) => {
      const row = buildRow(record, lookupMaps, errors, idx + 2) // +2：第 1 列是表頭
      if (row) rows.push(row)
    })

    validRows.value = rows
    rowErrors.value = errors
  }
  catch (err) {
    parseError.value = err?.message || '解析 CSV 失敗。'
  }
}

async function startImport() {
  if (!validRows.value.length) return
  importing.value = true
  importMessage.value = ''

  const { error } = await supabase.from(schema.value.table).insert(validRows.value)

  importing.value = false

  if (error) {
    importMessage.value = `匯入失敗：${toCmsErrorMessage(error)}`
    return
  }

  importDone.value = true
  importMessage.value = `已成功匯入 ${validRows.value.length} 筆。`
  emit('imported')
  validRows.value = []
}
</script>

<template>
  <button
    type="button"
    class="border border-[#171717] px-4 py-2 text-sm text-[#171717] transition-colors hover:bg-[#171717] hover:text-white"
    @click="openModal"
  >
    批次匯入
  </button>

  <Teleport to="body">
    <div v-if="open" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-black/40" @click="closeModal" />
      <div class="relative flex max-h-[85vh] w-full max-w-2xl flex-col bg-white shadow-xl">
        <div class="flex items-center justify-between border-b border-[#d4d4d4] px-5 py-4">
          <h2 class="font-serif text-xl tracking-tight">
            {{ schema?.title }}・批次匯入
          </h2>
          <button
            type="button"
            class="text-sm text-[#525252] transition-opacity hover:opacity-70"
            @click="closeModal"
          >
            關閉 ✕
          </button>
        </div>

        <div class="flex-1 overflow-y-auto px-5 py-4">
          <section class="space-y-3">
            <h3 class="text-sm font-medium text-[#171717]">
              1. 上傳 CSV
            </h3>
            <p class="text-sm text-[#525252]">
              把下面的欄位規格複製給 AI，請它依規則整理資料、輸出成 CSV 檔，再回來這裡上傳。
            </p>
            <div class="flex items-center gap-3">
              <input
                ref="fileInput"
                type="file"
                accept=".csv,text/csv"
                class="hidden"
                @change="onFileChange"
              >
              <button
                type="button"
                class="border border-[#171717] bg-[#171717] px-4 py-2 text-sm text-white"
                @click="pickFile"
              >
                選擇 CSV 檔
              </button>
              <span v-if="fileName" class="text-sm text-[#525252]">{{ fileName }}</span>
            </div>

            <p v-if="parseError" class="text-sm text-red-600">
              {{ parseError }}
            </p>

            <template v-if="fileName && !parseError">
              <p class="text-sm text-[#171717]">
                可匯入 {{ validRows.length }} 筆，有問題 {{ rowErrors.length }} 筆。
              </p>
              <ul v-if="rowErrors.length" class="max-h-32 list-disc space-y-1 overflow-y-auto border border-red-200 bg-red-50 p-3 pl-7 text-xs text-red-700">
                <li v-for="(reason, idx) in rowErrors" :key="idx">
                  {{ reason }}
                </li>
              </ul>
              <p v-if="importMessage" class="text-sm" :class="importDone ? 'text-green-700' : 'text-red-600'">
                {{ importMessage }}
              </p>
              <button
                v-if="!importDone"
                type="button"
                class="border border-[#171717] bg-[#171717] px-4 py-2 text-sm text-white transition-opacity disabled:opacity-50"
                :disabled="importing || !validRows.length"
                @click="startImport"
              >
                {{ importing ? '匯入中…' : `匯入 ${validRows.length} 筆` }}
              </button>
            </template>
          </section>

          <hr class="my-5 border-[#e5e5e5]">

          <section class="space-y-3">
            <h3 class="text-sm font-medium text-[#171717]">
              2. 欄位規格（給 AI 看）
            </h3>
            <pre class="whitespace-pre-wrap break-words border border-[#d4d4d4] bg-[#f5f5f5] p-3 text-xs leading-relaxed text-[#171717]">{{ markdown }}</pre>
          </section>
        </div>

        <div class="flex items-center gap-3 border-t border-[#d4d4d4] px-5 py-4">
          <button
            type="button"
            class="border border-[#171717] bg-[#171717] px-4 py-2 text-sm text-white transition-opacity hover:opacity-90"
            @click="copyMarkdown"
          >
            {{ copied ? '已複製 ✓' : '複製 Markdown' }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
