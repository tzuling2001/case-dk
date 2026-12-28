<script setup>
/**
 * 重設密碼，同一頁處理兩種情況：
 * - 從信件連結進來：supabase-js 會自動用網址裡的憑證登入，直接設定新密碼
 * - 沒有登入（或連結失效）：輸入 Email 寄送重設信
 */
definePageMeta({ layout: 'blank' })

// 要在建立 Supabase client 前先讀，client 處理完會把網址的 # 清掉
const linkHash = import.meta.client ? window.location.hash : ''

const supabase = useSupabase()
const { app } = useRuntimeConfig()

/** checking：確認連結中／request：寄送重設信／sent：已寄出／update：設定新密碼 */
const step = ref('checking')
const email = ref('')
const password = ref('')
const confirmation = ref('')
const errorMessage = ref('')
const pending = ref(false)

const TITLES = {
  checking: 'CMS · 重設密碼',
  request: 'CMS · 忘記密碼',
  sent: 'CMS · 已寄出重設信',
  update: 'CMS · 設定新密碼',
}

onMounted(async () => {
  const linkError = resetLinkError(linkHash)
  const { data } = await supabase.auth.getSession()
  step.value = data.session && !linkError ? 'update' : 'request'
  errorMessage.value = linkError
})

/** 執行送出動作，統一處理 pending 與錯誤訊息；成功回傳 true */
async function submit(action) {
  errorMessage.value = ''
  pending.value = true
  const { error } = await action()
  pending.value = false
  if (error) errorMessage.value = resetErrorMessage(error) || toCmsErrorMessage(error)
  return !error
}

async function sendEmail() {
  const redirectTo = `${window.location.origin}${withBase(app.baseURL, '/cms/reset-password')}`
  const ok = await submit(() => supabase.auth.resetPasswordForEmail(email.value.trim(), { redirectTo }))
  if (ok) step.value = 'sent'
}

async function savePassword() {
  const invalid = passwordError(password.value, confirmation.value)
  if (invalid) {
    errorMessage.value = invalid
    return
  }
  const ok = await submit(() => supabase.auth.updateUser({ password: password.value }))
  if (ok) await navigateTo('/cms')
}

function backToRequest() {
  errorMessage.value = ''
  step.value = 'request'
}
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-[#fafafa] px-4 font-noto text-[#171717]">
    <div class="w-full max-w-sm space-y-5">
      <h1 class="text-sm font-medium tracking-[0.04em]">
        {{ TITLES[step] }}
      </h1>

      <p v-if="step === 'checking'" class="text-sm text-[#525252]">確認連結中…</p>

      <form v-else-if="step === 'request'" class="space-y-5" @submit.prevent="sendEmail">
        <p v-if="errorMessage" class="text-sm text-red-600" role="alert">{{ errorMessage }}</p>
        <p class="text-sm text-[#525252]">輸入管理者 Email，我們會寄一封信給你，點信中的連結就能設定新密碼。</p>
        <label class="block space-y-1.5 text-sm">
          <span class="text-[#525252]">Email</span>
          <input
            v-model="email"
            type="email"
            required
            autocomplete="username"
            class="w-full border border-[#d4d4d4] bg-white px-3 py-2 outline-none focus:border-[#171717]"
          >
        </label>
        <button
          type="submit"
          :disabled="pending"
          class="w-full border border-[#171717] px-3 py-2 text-center text-sm transition-colors hover:bg-[#171717] hover:text-white disabled:opacity-50"
        >
          {{ pending ? '寄送中…' : '寄送重設信' }}
        </button>
      </form>

      <!-- 不透露這個 Email 有沒有帳號 -->
      <div v-else-if="step === 'sent'" class="space-y-3 text-sm text-[#525252]" role="status">
        <p>如果 {{ email }} 是管理者帳號，幾分鐘內會收到重設信。</p>
        <p>連結只能使用一次，請用這台裝置開啟最新的一封。</p>
        <button type="button" class="underline underline-offset-2 hover:opacity-70" @click="backToRequest">
          沒收到，重新寄送
        </button>
      </div>

      <form v-else class="space-y-5" @submit.prevent="savePassword">
        <label class="block space-y-1.5 text-sm">
          <span class="text-[#525252]">新密碼（至少 {{ PASSWORD_MIN_LENGTH }} 個字元）</span>
          <input
            v-model="password"
            type="password"
            required
            autocomplete="new-password"
            class="w-full border border-[#d4d4d4] bg-white px-3 py-2 outline-none focus:border-[#171717]"
          >
        </label>
        <label class="block space-y-1.5 text-sm">
          <span class="text-[#525252]">再輸入一次</span>
          <input
            v-model="confirmation"
            type="password"
            required
            autocomplete="new-password"
            class="w-full border border-[#d4d4d4] bg-white px-3 py-2 outline-none focus:border-[#171717]"
          >
        </label>
        <p v-if="errorMessage" class="text-sm text-red-600" role="alert">{{ errorMessage }}</p>
        <button
          type="submit"
          :disabled="pending"
          class="w-full border border-[#171717] px-3 py-2 text-center text-sm transition-colors hover:bg-[#171717] hover:text-white disabled:opacity-50"
        >
          {{ pending ? '儲存中…' : '儲存新密碼' }}
        </button>
      </form>

      <NuxtLink
        v-if="step === 'request' || step === 'sent'"
        to="/cms/login"
        class="block text-center text-sm text-[#525252] underline-offset-2 hover:underline"
      >
        回登入頁
      </NuxtLink>
    </div>
  </div>
</template>
