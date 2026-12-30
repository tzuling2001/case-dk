<script setup>
/**
 * 漢堡圖示 ⇄ 叉叉（大小 22.5px，線粗 2px、間距 4.5px）
 * 開啟：中線往中心縮短消失，上下兩線靠攏後轉成交叉；關閉時順序反過來
 */
defineProps({
  open: {
    type: Boolean,
    default: false,
  },
})
</script>

<template>
  <span class="menu-icon" :class="{ 'is-open': open }" aria-hidden="true">
    <span class="line line-top" />
    <span class="line line-middle" />
    <span class="line line-bottom" />
  </span>
</template>

<style scoped>
.menu-icon {
  position: relative;
  display: block;
  width: 22.5px;
  height: 15px;
}

/* 這裡的 transition 是「變回漢堡」：先轉平，再分開並長出中線 */
.line {
  position: absolute;
  top: 6.5px;
  left: 0;
  width: 100%;
  height: 2px;
  background: currentColor;
  transition:
    rotate 0.15s ease-in,
    translate 0.15s ease-out 0.15s,
    scale 0.15s ease-out 0.15s;
}

.line-top {
  translate: 0 -6.5px;
}

.line-bottom {
  translate: 0 6.5px;
}

/* 「變成叉叉」：先靠攏並縮掉中線，再轉成交叉 */
.is-open .line {
  translate: 0 0;
  transition:
    translate 0.15s ease-in,
    scale 0.15s ease-in,
    rotate 0.15s ease-out 0.15s;
}

.is-open .line-top {
  rotate: 45deg;
}

.is-open .line-middle {
  scale: 0 1;
}

.is-open .line-bottom {
  rotate: -45deg;
}

/* 選單裡的圖示是從 display: none 出現的，要指定起點才會播放 */
@starting-style {
  .is-open .line {
    rotate: 0deg;
    scale: 1 1;
  }

  .is-open .line-top {
    translate: 0 -6.5px;
  }

  .is-open .line-bottom {
    translate: 0 6.5px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .line,
  .is-open .line {
    transition: none;
  }
}
</style>
