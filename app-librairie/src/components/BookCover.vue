<template>
  <div class="cover" :class="`cover--${size}`">
    <img v-if="couverture" class="cover__image" :src="couverture" :alt="`Couverture de ${titre}`" />
    <div v-else class="cover__cloth" :style="{ background: `var(--app-cloth-${cloth})` }" aria-hidden="true">
      <span class="cover__rule" />
      <span class="cover__title">{{ titre }}</span>
      <span class="cover__rule cover__rule--bottom" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    id: string;
    titre: string;
    couverture: string | null;
    size?: 'sm' | 'lg';
  }>(),
  { size: 'sm' },
);

// Toiles foncées seulement (lisibles avec --app-on-cloth)
const CLOTHS = [1, 2, 3, 5, 7, 8];

// Même livre = même couleur à chaque affichage : on dérive la toile de l'id
const cloth = computed(() => {
  let hash = 0;
  for (const char of props.id) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }
  return CLOTHS[hash % CLOTHS.length];
});
</script>

<style scoped src="../styles/components/BookCover.css"></style>
