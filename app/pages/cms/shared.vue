<script setup>
definePageMeta({ layout: 'cms' })

usePageSeo({
  title: 'CMS · 共用設定',
  description: '導覽列與首頁／footer 等共用文案管理',
  noIndex: true,
})

function emptyHeader() {
  return { title: '', social: { instagram: '', title: '' }, nav: [] }
}
function emptyMemories() {
  return { title: '', of: '', name: '', footer_left: '', footer_right: '', scroll: '' }
}

const supabase = useSupabase()
const loading = ref(true)
const saving = ref('')
const message = ref('')
const errors = ref({})

const header = ref(emptyHeader())
const memories = ref(emptyMemories())

async function load() {
  loading.value = true
  message.value = ''
  const { data, error } = await supabase
    .from('site_settings')
    .select('key, value')
  loading.value = false

  if (error) {
    message.value = error.message
    return
  }
  const map = Object.fromEntries((data || []).map(row => [row.key, row.value]))

  header.value = {
    ...emptyHeader(),
    ...map.header,
    social: { ...emptyHeader().social, ...map.header?.social },
    nav: (map.header?.nav || []).map(item => ({ title: item.title || '', type: item.type || '', value: item.value || '' })),
  }
  memories.value = { ...emptyMemories(), ...map.memories }

  errors.value = {}
}

function addNavItem() {
  header.value.nav.push({ title: '', type: '', value: '' })
}
function removeNavItem(index) {
  header.value.nav.splice(index, 1)
}

async function save(key, value) {
  saving.value = key
  errors.value = { ...errors.value, [key]: '' }
  message.value = ''
  const { error } = await supabase
    .from('site_settings')
    .upsert({ key, value, updated_at: new Date().toISOString() }, { onConflict: 'key' })
  saving.value = ''

  if (error) {
    errors.value = { ...errors.value, [key]: error.message }
    return
  }
  message.value = `已儲存：${key}`
}

function saveHeader() {
  save('header', {
    title: header.value.title,
    social: { ...header.value.social },
    nav: header.value.nav.map(item => ({ title: item.title, type: item.type, value: item.value })),
  })
}

function saveMemories() {
  save('memories', { ...memories.value })
}

onMounted(load)
</script>

<template>
  <div class="w-full max-w-3xl space-y-8">
    <div>
      <h1 class="font-serif text-3xl tracking-tight">
        共用設定
      </h1>
      <p class="mt-1 text-sm text-[#525252]">
        導覽列、首頁／footer 等跨頁面共用文案，儲存後重新整理前台即可看到。
      </p>
    </div>

    <p v-if="message" class="text-sm text-emerald-700">{{ message }}</p>
    <p v-if="loading" class="text-sm text-[#525252]">載入中…</p>

    <template v-else>
      <!-- 導覽列 -->
      <section class="space-y-4 border border-[#d4d4d4] bg-white p-5 sm:p-6">
        <h2 class="text-base font-medium">導覽列（header）</h2>

        <label class="block space-y-1.5 text-sm">
          <span class="text-[#525252]">站名</span>
          <input
            v-model="header.title"
            class="w-full border border-[#d4d4d4] bg-white px-3 py-2 outline-none focus:border-[#171717]"
          >
        </label>

        <div class="grid gap-4 sm:grid-cols-2">
          <label class="block space-y-1.5 text-sm">
            <span class="text-[#525252]">Instagram 連結</span>
            <input
              v-model="header.social.instagram"
              class="w-full border border-[#d4d4d4] bg-white px-3 py-2 outline-none focus:border-[#171717]"
              placeholder="https://www.instagram.com/..."
            >
          </label>
          <label class="block space-y-1.5 text-sm">
            <span class="text-[#525252]">Instagram 顯示文字</span>
            <input
              v-model="header.social.title"
              class="w-full border border-[#d4d4d4] bg-white px-3 py-2 outline-none focus:border-[#171717]"
              placeholder="@account"
            >
          </label>
        </div>

        <div class="space-y-2">
          <span class="text-sm text-[#525252]">導覽項目</span>
          <div
            v-for="(item, index) in header.nav"
            :key="index"
            class="grid gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]"
          >
            <input
              v-model="item.title"
              placeholder="標題"
              class="w-full border border-[#d4d4d4] bg-white px-3 py-2 text-sm outline-none focus:border-[#171717]"
            >
            <input
              v-model="item.type"
              placeholder="type（如 link）"
              class="w-full border border-[#d4d4d4] bg-white px-3 py-2 text-sm outline-none focus:border-[#171717]"
            >
            <input
              v-model="item.value"
              placeholder="value（路徑或 id）"
              class="w-full border border-[#d4d4d4] bg-white px-3 py-2 text-sm outline-none focus:border-[#171717]"
            >
            <button
              type="button"
              class="border border-red-300 px-3 py-2 text-xs text-red-600 transition-colors hover:bg-red-50"
              @click="removeNavItem(index)"
            >
              刪除
            </button>
          </div>
          <button
            type="button"
            class="border border-[#d4d4d4] bg-white px-3 py-1.5 text-xs text-[#525252] transition-colors hover:border-[#171717]"
            @click="addNavItem"
          >
            + 新增導覽項目
          </button>
        </div>

        <p v-if="errors.header" class="text-sm text-red-600">{{ errors.header }}</p>

        <button
          type="button"
          class="border border-[#171717] bg-[#171717] px-4 py-2 text-sm text-white transition-opacity disabled:opacity-50"
          :disabled="saving === 'header'"
          @click="saveHeader"
        >
          {{ saving === 'header' ? '儲存中…' : '儲存' }}
        </button>
      </section>

      <!-- 首頁／Footer（Memories） -->
      <section class="space-y-4 border border-[#d4d4d4] bg-white p-5 sm:p-6">
        <h2 class="text-base font-medium">首頁／Footer 文案（memories）</h2>

        <div class="grid gap-4 sm:grid-cols-2">
          <label class="block space-y-1.5 text-sm">
            <span class="text-[#525252]">標題（title）</span>
            <input
              v-model="memories.title"
              class="w-full border border-[#d4d4d4] bg-white px-3 py-2 outline-none focus:border-[#171717]"
            >
          </label>
          <label class="block space-y-1.5 text-sm">
            <span class="text-[#525252]">of</span>
            <input
              v-model="memories.of"
              class="w-full border border-[#d4d4d4] bg-white px-3 py-2 outline-none focus:border-[#171717]"
            >
          </label>
          <label class="block space-y-1.5 text-sm">
            <span class="text-[#525252]">姓名（name）</span>
            <input
              v-model="memories.name"
              class="w-full border border-[#d4d4d4] bg-white px-3 py-2 outline-none focus:border-[#171717]"
            >
          </label>
          <label class="block space-y-1.5 text-sm">
            <span class="text-[#525252]">捲動提示（scroll）</span>
            <input
              v-model="memories.scroll"
              class="w-full border border-[#d4d4d4] bg-white px-3 py-2 outline-none focus:border-[#171717]"
            >
          </label>
          <label class="block space-y-1.5 text-sm">
            <span class="text-[#525252]">頁尾左側（footer_left）</span>
            <input
              v-model="memories.footer_left"
              class="w-full border border-[#d4d4d4] bg-white px-3 py-2 outline-none focus:border-[#171717]"
            >
          </label>
          <label class="block space-y-1.5 text-sm">
            <span class="text-[#525252]">頁尾右側（footer_right）</span>
            <input
              v-model="memories.footer_right"
              class="w-full border border-[#d4d4d4] bg-white px-3 py-2 outline-none focus:border-[#171717]"
            >
          </label>
        </div>

        <p v-if="errors.memories" class="text-sm text-red-600">{{ errors.memories }}</p>

        <button
          type="button"
          class="border border-[#171717] bg-[#171717] px-4 py-2 text-sm text-white transition-opacity disabled:opacity-50"
          :disabled="saving === 'memories'"
          @click="saveMemories"
        >
          {{ saving === 'memories' ? '儲存中…' : '儲存' }}
        </button>
      </section>
    </template>
  </div>
</template>
