<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Catalogue</ion-title>
        <ion-buttons slot="end">
          <theme-toggle />
          <ion-button aria-label="Se déconnecter" title="Se déconnecter" @click="handleLogout">
            <ion-icon slot="icon-only" :icon="logOutOutline" />
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <div class="catalogue">
        <p class="app-muted catalogue__account">
          Connecté avec <strong>{{ user?.email }}</strong>
        </p>

        <div class="empty">
          <ion-icon class="empty__icon" :icon="libraryOutline" aria-hidden="true" />
          <h2 class="app-display empty__title">Aucun livre pour l'instant</h2>
          <p class="app-muted empty__text">La liste des livres et l'ajout arrivent à l'étape suivante.</p>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonButton, IonButtons, IonContent, IonHeader, IonIcon, IonPage, IonTitle, IonToolbar } from '@ionic/vue';
import { libraryOutline, logOutOutline } from 'ionicons/icons';
import { useRouter } from 'vue-router';

import ThemeToggle from '@/components/ThemeToggle.vue';
import { useAuth } from '@/composables/useAuth';
import { logout } from '@/services/auth.service';

const router = useRouter();
const { user } = useAuth();

async function handleLogout() {
  await logout();
  await router.replace('/login');
}
</script>

<style scoped>
.catalogue {
  display: flex;
  flex-direction: column;
  gap: var(--app-space-6);
  max-width: 720px;
  margin-inline: auto;
  padding: var(--app-space-4);
}

.catalogue__account {
  margin: 0;
  font-size: var(--app-text-sm);
}

.catalogue__account strong {
  color: var(--app-ink);
  font-weight: 600;
}

.empty {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--app-space-2);
  padding-block: var(--app-space-6);
  border-top: 1px solid var(--app-line);
}

.empty__icon {
  font-size: 40px;
  color: var(--ion-color-primary);
}

.empty__title {
  margin: var(--app-space-2) 0 0;
  font-size: var(--app-text-xl);
  line-height: 1.2;
}

.empty__text {
  margin: 0;
  max-width: 36ch;
  line-height: 1.5;
}
</style>
