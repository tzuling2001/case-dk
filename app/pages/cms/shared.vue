<script setup>
definePageMeta({ layout: 'cms' })

usePageSeo({
  title: 'CMS · 共用設定',
  description: '導覽列等共用文案管理',
  noIndex: true,
})

function emptyHeader() {
  return { title: '', social: { instagram: '', title: '' }, nav: [] }
}

const supabase = useSupabase()
const loading = ref(true)
const saving = ref('')
const message = ref('')
const errors = ref({})

const header = ref(emptyHeader())

async function load() {
  loading.value = true
  message.value = ''
  const { data, error } = await supabase
    .from('site_settings')
    .select('key, value')
  loading.value = false

  if (error) {
    message.value = toCmsErrorMessage(error)
    return
  }
  const map = Object.fromEntries((data || []).map(row => [row.key, row.value]))

  header.value = {
    ...emptyHeader(),
    ...map.header,
    social: { ...emptyHeader().social, ...map.header?.social },
    nav: (map.header?.nav || []).map(item => ({ title: item.title || '', type: item.type || '', value: item.value || '' })),
  }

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
    errors.value = { ...errors.value, [key]: toCmsErrorMessage(error) }
    return
  }
  message.value = `已儲存：${key}`
}

function saveHeader() {
  if (!isSafeHref(header.value.social.instagram)) {
    errors.value = { ...errors.value, header: 'Instagram 連結格式不正確，只允許 http(s) 網址' }
    return
  }
  const badNavItem = header.value.nav.find(item => item.type === 'link' && !isSafeHref(item.value))
  if (badNavItem) {
    errors.value = { ...errors.value, header: `導覽項目「${badNavItem.title || badNavItem.value}」的連結格式不正確，只允許 http(s) 網址或站內路徑` }
    return
  }

  save('header', {
    title: header.value.title,
    social: { ...header.value.social },
    nav: header.value.nav.map(item => ({ title: item.title, type: item.type, value: item.value })),
  })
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
        導覽列等跨頁面共用文案，儲存後重新整理前台即可看到。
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
    </template>
  </div>
</template>
