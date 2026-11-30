<script setup>
defineProps({
  tabs: {
    type: Array,
    required: true,
  },
})

const route = useRoute()
</script>

<template>
  <nav class="flex gap-1 border-b border-[#d4d4d4]">
    <NuxtLink
      v-for="tab in tabs"
      :key="tab.to"
      :to="tab.to"
      class="-mb-px border-b-2 px-4 py-2 text-sm transition-colors"
      :class="route.path === tab.to
        ? 'border-[#171717] font-medium text-[#171717]'
        : 'border-transparent text-[#525252] hover:text-[#171717]'"
    >
      {{ tab.label }}
    </NuxtLink>
  </nav>
</template>
