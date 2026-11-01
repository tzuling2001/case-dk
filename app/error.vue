<script setup>
const props = defineProps({
  error: {
    type: Object,
    required: true,
  },
})

const statusCode = computed(() => props.error?.statusCode || 500)
const isNotFound = computed(() => statusCode.value === 404)

const title = computed(() =>
  isNotFound.value ? '找不到頁面' : '發生錯誤',
)
const description = computed(() =>
  isNotFound.value
    ? '你要找的頁面不存在，或已經被移動了。'
    : '伺服器暫時無法處理這個請求，請稍後再試。',
)

usePageSeo({
  title,
  description,
  noIndex: true,
})

function handleClear() {
  clearError({ redirect: '/' })
}
</script>

<template>
  <div class="error-page">
    <main class="error-page__main">
      <p class="error-page__code" aria-hidden="true">{{ statusCode }}</p>
      <h1 class="error-page__title">{{ title }}</h1>
      <p class="error-page__desc">{{ description }}</p>
      <button type="button" class="error-page__cta" @click="handleClear">
        回到首頁
      </button>
    </main>
  </div>
</template>

<style scoped>
.error-page {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 2rem;
  background:
    radial-gradient(circle at top, rgba(181, 207, 232, 0.55), transparent 55%),
    linear-gradient(180deg, #eef5fb 0%, #f7fafc 100%);
  color: #243447;
  font-family: 'Noto Sans TC', 'Dosis', sans-serif;
}

.error-page__main {
  max-width: 28rem;
  text-align: center;
}

.error-page__code {
  margin: 0;
  font-family: 'Cinzel Decorative', serif;
  font-size: clamp(3.5rem, 12vw, 6rem);
  line-height: 1;
  color: #7fa3c4;
}

.error-page__title {
  margin: 1rem 0 0.5rem;
  font-family: 'Bodoni Moda', serif;
  font-size: clamp(1.75rem, 4vw, 2.25rem);
  font-weight: 400;
}

.error-page__desc {
  margin: 0 0 1.75rem;
  line-height: 1.7;
  color: #4a5d73;
}

.error-page__cta {
  appearance: none;
  border: 1px solid #7fa3c4;
  background: transparent;
  color: inherit;
  padding: 0.75rem 1.5rem;
  font: inherit;
  letter-spacing: 0.04em;
  cursor: pointer;
  transition: background-color 160ms ease, color 160ms ease;
}

.error-page__cta:hover,
.error-page__cta:focus-visible {
  background: #7fa3c4;
  color: #fff;
  outline: none;
}
</style>
