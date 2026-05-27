<script setup>
import { RouterView } from 'vue-router'
</script>

<template>
  <!-- Phone frame -->
  <div class="phone-frame">
    <div class="phone-inner phone-scroll">
      <RouterView v-slot="{ Component, route }">
        <transition name="page" mode="out-in">
          <component :is="Component" :key="route.path" />
        </transition>
      </RouterView>
    </div>
  </div>
</template>

<style>
.page-enter-active,
.page-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}

.page-enter-from {
  opacity: 0;
  transform: translateY(10px);
}

.page-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

/* ====== PHONE FRAME ====== */
.phone-frame {
  width: 390px;
  max-width: 100%;
  height: 720px;
  max-height: calc(100vh - 48px);
  background: #FFFFFF;
  border-radius: 36px;
  box-shadow:
    0 24px 60px rgba(0,0,0,0.12),
    0 4px 16px rgba(0,0,0,0.06);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.phone-inner {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
}

@media (max-width: 420px) {
  .phone-frame {
    border-radius: 0;
    height: 100vh;
    max-height: 100vh;
  }
}
</style>
