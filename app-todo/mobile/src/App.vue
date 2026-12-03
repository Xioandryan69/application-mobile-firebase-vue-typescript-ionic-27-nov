<script setup lang="ts">
import {
  IonApp,
  IonIcon,
  IonLabel,
  IonRouterOutlet,
  IonSpinner,
  IonTabBar,
  IonTabButton,
  IonTabs,
} from '@ionic/vue';
import { checkboxOutline, folderOutline, timeOutline } from 'ionicons/icons';
import { useAuth } from './composables/useAuth';
import AuthView from './views/AuthView.vue';

const { user, loading } = useAuth();
</script>

<template>
  <IonApp>
    <div
      v-if="loading"
      style="
        display: flex;
        justify-content: center;
        align-items: center;
        height: 100vh;
      "
    >
      <IonSpinner name="crescent" />
    </div>

    <AuthView v-else-if="!user" />

    <IonTabs v-else>
      <IonRouterOutlet />
      <IonTabBar slot="bottom">
        <IonTabButton tab="tasks" href="/tasks">
          <IonIcon :icon="checkboxOutline" />
          <IonLabel>Tâches</IonLabel>
        </IonTabButton>
        <IonTabButton tab="categories" href="/categories">
          <IonIcon :icon="folderOutline" />
          <IonLabel>Catégories</IonLabel>
        </IonTabButton>
        <IonTabButton tab="history" href="/history">
          <IonIcon :icon="timeOutline" />
          <IonLabel>Historique</IonLabel>
        </IonTabButton>
      </IonTabBar>
    </IonTabs>
  </IonApp>
</template>