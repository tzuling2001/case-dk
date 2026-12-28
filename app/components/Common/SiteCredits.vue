<script setup>
/**
 * 首頁手機版頁尾：製作名單
 * 設計稿：Figma「給TZ」89:2467 底部（寬 360）
 */
import homeData from '../../assets/data/home.json'

const { credits } = homeData
</script>

<template>
  <footer class="bg-black px-8 pb-4 pt-[17px] font-helvetica font-light text-white">
    <dl class="grid grid-cols-[111px_1fr] text-[10px] leading-3">
      <div v-for="role in credits.roles" :key="role.title">
        <dt>{{ role.title }}</dt>
        <dd v-for="(name, index) in role.names" :key="name" class="uppercase" :class="index === 0 ? 'mt-3' : ''">
          {{ name }}
        </dd>
      </div>
    </dl>
    <p class="mt-6 flex justify-between gap-4 text-[13px] uppercase leading-4">
      <span>{{ credits.site }}</span>
      <span>{{ credits.note }}</span>
    </p>
  </footer>
</template>
