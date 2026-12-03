<template>
  <div class="shelf" aria-hidden="true">
    <span
      v-for="(spine, index) in spines"
      :key="index"
      class="spine"
      :class="{ 'spine--leaning': spine.leaning }"
      :style="{
        width: `${spine.width}px`,
        height: `${spine.height}%`,
        background: `var(--app-cloth-${spine.cloth})`,
      }"
    >
      <span v-for="band in spine.bands" :key="band" class="band" :style="{ top: `${band}%` }" />
    </span>
  </div>
</template>

<script setup lang="ts">
// Dos de livres : largeur (épaisseur du livre), hauteur (format), toile, filets dorés
const spines = [
  { width: 18, height: 78, cloth: 1, bands: [10, 86] },
  { width: 26, height: 92, cloth: 2, bands: [8, 14] },
  { width: 14, height: 70, cloth: 6, bands: [] },
  { width: 22, height: 84, cloth: 3, bands: [12, 80, 86] },
  { width: 30, height: 100, cloth: 4, bands: [6] },
  { width: 16, height: 74, cloth: 5, bands: [] },
  { width: 20, height: 88, cloth: 7, bands: [10, 16] },
  { width: 24, height: 80, cloth: 8, bands: [84], leaning: true },
];
</script>

<style scoped src="../styles/components/BookShelf.css"></style>
