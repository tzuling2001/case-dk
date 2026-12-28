<script setup>
definePageMeta({ layout: 'blank' })

const supabase = useSupabase()

const email = ref('')
const password = ref('')
const errorMessage = ref('')
const pending = ref(false)

async function onSubmit() {
  errorMessage.value = ''
  pending.value = true

  const { error } = await supabase.auth.signInWithPassword({
    email: email.value,
    password: password.value,
  })

  pending.value = false

  if (error) {
    errorMessage.value = '帳號或密碼錯誤'
    return
  }

  await navigateTo('/cms')
}
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-[#fafafa] px-4 font-noto text-[#171717]">
    <form class="w-full max-w-sm space-y-5" @submit.prevent="onSubmit">
      <h1 class="text-sm font-medium tracking-[0.04em]">
        CMS · 登入
      </h1>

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

      <label class="block space-y-1.5 text-sm">
        <span class="text-[#525252]">密碼</span>
        <input
          v-model="password"
          type="password"
          required
          autocomplete="current-password"
          class="w-full border border-[#d4d4d4] bg-white px-3 py-2 outline-none focus:border-[#171717]"
        >
      </label>

      <p v-if="errorMessage" class="text-sm text-red-600">
        {{ errorMessage }}
      </p>

      <button
        type="submit"
        :disabled="pending"
        class="w-full border border-[#171717] px-3 py-2 text-center text-sm transition-colors hover:bg-[#171717] hover:text-white disabled:opacity-50"
      >
        {{ pending ? '登入中…' : '登入' }}
      </button>

      <NuxtLink
        to="/cms/reset-password"
        class="block text-center text-sm text-[#525252] underline-offset-2 hover:underline"
      >
        忘記密碼？
      </NuxtLink>
    </form>
  </div>
</template>
