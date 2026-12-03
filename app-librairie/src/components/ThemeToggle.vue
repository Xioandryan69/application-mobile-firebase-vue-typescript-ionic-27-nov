<template>
  <ion-button :aria-label="labels[mode]" :title="labels[mode]" @click="cycleTheme">
    <ion-icon slot="icon-only" :icon="icons[mode]" />
  </ion-button>
</template>

<script setup lang="ts">
import { IonButton, IonIcon } from '@ionic/vue';
import { contrastOutline, moonOutline, sunnyOutline } from 'ionicons/icons';

import { useTheme, type ThemeMode } from '@/composables/useTheme';

const { mode, cycleTheme } = useTheme();

const icons: Record<ThemeMode, string> = {
  system: contrastOutline,
  light: sunnyOutline,
  dark: moonOutline,
};

const labels: Record<ThemeMode, string> = {
  system: 'Thème : système',
  light: 'Thème : clair',
  dark: 'Thème : sombre',
};
</script>
